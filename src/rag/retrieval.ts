import path from 'node:path';
import fs from 'node:fs';
import { OpenAIEmbeddings } from '@langchain/openai';
import { HNSWLib } from '@langchain/community/vectorstores/hnswlib';

const VECTOR_STORE_DIR = path.resolve(process.cwd(), 'vector_store');

export async function getVectorStore() {
  if (!fs.existsSync(VECTOR_STORE_DIR)) {
    return null;
  }
  
  const embeddings = new OpenAIEmbeddings();
  return await HNSWLib.load(VECTOR_STORE_DIR, embeddings);
}

export async function queryPrinciples(query: string, k: number = 3) {
  const vectorStore = await getVectorStore();
  if (!vectorStore) {
    console.warn('Vector store not found. Returning mock principles.');
    return [
      { pageContent: 'Hypertrophy is best achieved with a mix of 6-12 reps per set.', metadata: { source: 'mock' } },
      { pageContent: 'Prioritize compounds (squats, bench, deadlifts) early in the session.', metadata: { source: 'mock' } },
    ];
  }
  
  const results = await vectorStore.similaritySearch(query, k);
  return results;
}

export type Equipment = 'barbell' | 'squat rack' | 'cable pulley' | 'MX100 dumbbells';

const EQUIPMENT_MAP: Record<string, string> = {
  'Leg Press': 'MX100 Dumbbell Goblet Squat',
  'Lat Pulldown': 'Cable Pulley Lat Pulldown',
  'Leg Extension': 'Dumbbell Leg Extension',
  'Seated Row': 'Cable Pulley Seated Row',
  'Pec Deck': 'Cable Fly',
};

export function swapExerciseForGarage(exercise: string, availableEquipment: Equipment[]): string {
  if (EQUIPMENT_MAP[exercise]) {
    return EQUIPMENT_MAP[exercise];
  }
  return exercise; // Default to original if no swap is defined
}
