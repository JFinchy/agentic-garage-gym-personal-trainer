import { describe, it, expect, vi, beforeEach } from 'vitest';
import { routineGeneratorNode } from './nodes';
import * as volumeUtils from '../utils/volume';
import * as retrieval from '../rag/retrieval';
import { HumanMessage } from '@langchain/core/messages';

vi.mock('../utils/volume', () => ({
  getUnderVolumeMuscleGroups: vi.fn(),
}));

vi.mock('../rag/retrieval', () => ({
  queryPrinciples: vi.fn().mockResolvedValue([{ pageContent: 'Some principles', metadata: {} }]),
  swapExerciseForGarage: vi.fn((ex) => ex),
}));

// Mock ChatGoogleGenerativeAI to avoid actual API calls during module load
vi.mock('@langchain/google-genai', () => ({
  ChatGoogleGenerativeAI: class {
    withStructuredOutput = vi.fn().mockReturnValue({
      invoke: vi.fn().mockResolvedValue({
        exercises: [
          { exercise_name: 'Leg Press', target_reps: 8, weight: 135, muscle_group: 'Quads', tempo: '2-1-1' },
          { exercise_name: 'Lat Pulldown', target_reps: 12, weight: 100, muscle_group: 'Back', tempo: '2-1-2' },
        ],
      }),
    });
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
