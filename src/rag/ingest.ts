import fs from 'node:fs';
import path from 'node:path';
import { PDFParse } from 'pdf-parse';
import { createEmbeddings } from '../llm/provider';
import { HNSWLib } from '@langchain/community/vectorstores/hnswlib';
import { RecursiveCharacterTextSplitter } from '@langchain/textsplitters';
import { Document } from '@langchain/core/documents';

const RESOURCES_DIR = path.resolve(process.cwd(), 'resources');
const VECTOR_STORE_DIR = path.resolve(process.cwd(), 'vector_store');

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// The embeddings provider swallows a rejected batch (e.g. a transient 429/500)
// into empty vectors instead of throwing, so we verify the store's own dimension
// check accepted the batch and retry the whole slice on failure.
async function addWithRetry(add: () => Promise<void>, attempts = 3) {
  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      await add();
      return;
    } catch (err) {
      if (attempt === attempts) throw err;
      const backoffMs = 1000 * attempt;
      console.warn(`Batch embed failed (attempt ${attempt}/${attempts}), retrying in ${backoffMs}ms: ${(err as Error).message}`);
      await sleep(backoffMs);
    }
  }
}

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
    const parser = new PDFParse({ data: dataBuffer });
    const pdfData = await parser.getText();
    await parser.destroy();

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

  const embeddings = createEmbeddings();

  // Fail fast: the embeddings provider can silently swallow per-batch errors
  // (e.g. an unsupported model name) and return empty vectors instead of throwing.
  // Verify the model actually returns a real embedding before spending time on the full batch.
  const probe = await embeddings.embedQuery('ingest sanity check');
  if (!probe || probe.length === 0) {
    throw new Error('Embeddings provider returned an empty vector for a test query — check LLM_PROVIDER/model config.');
  }

  // Embed in small sequential slices rather than one big HNSWLib.fromDocuments() call.
  // The embeddings provider fans batches out in parallel internally and swallows
  // per-batch failures (e.g. rate limits) into empty vectors instead of throwing,
  // so keeping batches small and sequential avoids tripping provider rate limits.
  const BATCH_SIZE = 90;
  let vectorStore: HNSWLib | undefined;
  for (let i = 0; i < chunks.length; i += BATCH_SIZE) {
    const slice = chunks.slice(i, i + BATCH_SIZE);
    console.info(`Embedding chunks ${i + 1}-${Math.min(i + BATCH_SIZE, chunks.length)} of ${chunks.length}...`);
    await addWithRetry(async () => {
      if (!vectorStore) {
        vectorStore = await HNSWLib.fromDocuments(slice, embeddings);
      } else {
        await vectorStore.addDocuments(slice);
      }
    });
    await sleep(300);
  }

  await vectorStore!.save(VECTOR_STORE_DIR);
  console.info(`Vector store saved to ${VECTOR_STORE_DIR}`);
}

ingest().catch((err) => {
  console.error('Ingestion failed:', err);
  process.exit(1);
});
