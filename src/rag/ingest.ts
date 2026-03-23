import fs from 'node:fs';
import path from 'node:path';
import pdf from 'pdf-parse';
import { OpenAIEmbeddings } from '@langchain/openai';
import { HNSWLib } from '@langchain/community/vectorstores/hnswlib';
import { RecursiveCharacterTextSplitter } from '@langchain/textsplitters';
import { Document } from '@langchain/core/documents';

const RESOURCES_DIR = path.resolve(process.cwd(), 'resources');
const VECTOR_STORE_DIR = path.resolve(process.cwd(), 'vector_store');

async function ingest() {
  if (!fs.existsSync(RESOURCES_DIR)) {
    console.warn(`Resources directory not found: ${RESOURCES_DIR}`);
    fs.mkdirSync(RESOURCES_DIR, { recursive: true });
    console.info('Please place your PDF files in the resources directory and run again.');
    return;
  }

  const files = fs.readdirSync(RESOURCES_DIR).filter((f) => f.endsWith('.pdf'));
  if (files.length === 0) {
    console.info('No PDF files found in resources directory.');
    return;
  }

  const documents: Document[] = [];

  for (const file of files) {
    console.info(`Processing ${file}...`);
    const filePath = path.join(RESOURCES_DIR, file);
    const dataBuffer = fs.readFileSync(filePath);
    const pdfData = await pdf(dataBuffer);
    
    documents.push(new Document({
      pageContent: pdfData.text,
      metadata: { source: file },
    }));
  }

  const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: 1000,
    chunkOverlap: 200,
  });

  const chunks = await splitter.splitDocuments(documents);
  console.info(`Created ${chunks.length} chunks.`);

  const embeddings = new OpenAIEmbeddings();
  const vectorStore = await HNSWLib.fromDocuments(chunks, embeddings);

  await vectorStore.save(VECTOR_STORE_DIR);
  console.info(`Vector store saved to ${VECTOR_STORE_DIR}`);
}

ingest().catch((err) => {
  console.error('Ingestion failed:', err);
  process.exit(1);
});
