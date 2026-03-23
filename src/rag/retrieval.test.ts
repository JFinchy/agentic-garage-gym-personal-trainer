import { describe, it, expect, vi } from 'vitest';
import { queryPrinciples, swapExerciseForGarage, Equipment } from './retrieval';

describe('RAG Retrieval & Logic', () => {
  it('should return mock principles when vector store is missing', async () => {
    const results = await queryPrinciples('hypertrophy');
    expect(results.length).toBeGreaterThan(0);
    expect(results[0].metadata.source).toBe('mock');
  });

  it('should swap machine exercises for garage-friendly ones', () => {
    const equipment: Equipment[] = ['MX100 dumbbells', 'cable pulley'];
    
    expect(swapExerciseForGarage('Leg Press', equipment)).toBe('MX100 Dumbbell Goblet Squat');
    expect(swapExerciseForGarage('Lat Pulldown', equipment)).toBe('Cable Pulley Lat Pulldown');
    expect(swapExerciseForGarage('Pec Deck', equipment)).toBe('Cable Fly');
  });

  it('should keep exercises that are already garage-friendly', () => {
    const equipment: Equipment[] = ['barbell'];
    expect(swapExerciseForGarage('Barbell Squat', equipment)).toBe('Barbell Squat');
  });
});
