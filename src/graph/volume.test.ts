import { describe, it, expect, vi, beforeEach } from 'vitest';
import { routineGeneratorNode } from './nodes';
import * as volumeUtils from '../utils/volume';
import * as retrieval from '../rag/retrieval';
import { HumanMessage } from '@langchain/core/messages';

vi.mock('../utils/volume', () => ({
  getUnderVolumeMuscleGroups: vi.fn(),
}));

vi.mock('../rag/retrieval', () => ({
  queryPrinciples: vi.fn().mockResolvedValue('Some principles'),
  swapExerciseForGarage: vi.fn((ex) => ex),
}));

// Mock ChatOpenAI to avoid actual API calls during module load
vi.mock('@langchain/openai', () => ({
  ChatOpenAI: class {
    withStructuredOutput = vi.fn().mockReturnValue({});
  },
}));

describe('Volume Catch-up Logic', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should prepend catch-up sets when muscle groups are under volume', async () => {
    // Mock under-volume muscle groups
    vi.mocked(volumeUtils.getUnderVolumeMuscleGroups).mockReturnValue(['Chest', 'Back']);

    const state: any = {
      messages: [new HumanMessage('Push day')],
      environment: { equipment: ['dumbbells'] },
      workoutQueue: [],
    };

    const result = await routineGeneratorNode(state);

    expect(result.workoutQueue.length).toBeGreaterThan(2);
    expect(result.workoutQueue[0].muscle_group).toBe('Chest');
    expect(result.workoutQueue[0].isCatchUp).toBe(true);
    expect(result.workoutQueue[1].muscle_group).toBe('Back');
    expect(result.workoutQueue[1].isCatchUp).toBe(true);
    
    // Verify remaining routine is still there
    expect(result.workoutQueue.some(ex => ex.muscle_group === 'Quads')).toBe(true);
  });

  it('should not prepend catch-up sets when no muscle groups are under volume', async () => {
    vi.mocked(volumeUtils.getUnderVolumeMuscleGroups).mockReturnValue([]);

    const state: any = {
      messages: [new HumanMessage('Push day')],
      environment: { equipment: ['dumbbells'] },
      workoutQueue: [],
    };

    const result = await routineGeneratorNode(state);

    expect(result.workoutQueue.length).toBe(2);
    expect(result.workoutQueue.every(ex => !ex.isCatchUp)).toBe(true);
  });
});
