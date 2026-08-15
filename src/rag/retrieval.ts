import path from 'node:path';
import fs from 'node:fs';
import { createEmbeddings } from '../llm/provider';
import { HNSWLib } from '@langchain/community/vectorstores/hnswlib';

const VECTOR_STORE_DIR = path.resolve(process.cwd(), 'vector_store');

export async function getVectorStore() {
  if (!fs.existsSync(VECTOR_STORE_DIR)) {
    return null;
  }
  
  const embeddings = createEmbeddings();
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

// Equipment is a flexible, user-editable list (see src/api/profile.ts), not a fixed enum.
export type Equipment = string;

// Each swap target requires specific equipment the user may or may not actually have.
const EQUIPMENT_MAP: Record<string, { swap: string; requires: Equipment }> = {
  'Leg Press': { swap: 'MX100 Dumbbell Goblet Squat', requires: 'MX100 dumbbells' },
  'Lat Pulldown': { swap: 'Cable Pulley Lat Pulldown', requires: 'cable pulley' },
  'Leg Extension': { swap: 'Dumbbell Leg Extension', requires: 'MX100 dumbbells' },
  'Seated Row': { swap: 'Cable Pulley Seated Row', requires: 'cable pulley' },
  'Pec Deck': { swap: 'Cable Fly', requires: 'cable pulley' },
};

export function swapExerciseForGarage(exercise: string, availableEquipment: Equipment[]): string {
  const mapping = EQUIPMENT_MAP[exercise];
  if (mapping && availableEquipment.includes(mapping.requires)) {
    return mapping.swap;
  }
  return exercise; // Default to original if no swap is defined, or the required equipment isn't available
}
