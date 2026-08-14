import { describe, it, expect, vi } from 'vitest';
import { graph } from './workflow';
import { HumanMessage } from '@langchain/core/messages';

// Mock ChatGoogleGenerativeAI to avoid real API calls during this integration test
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

// Mock RAG retrieval so this test is independent of whether a real vector_store/ exists on disk
vi.mock('../rag/retrieval', () => ({
  queryPrinciples: vi.fn().mockResolvedValue([{ pageContent: 'Some principles', metadata: {} }]),
  swapExerciseForGarage: vi.fn((ex: string) => {
    const map: Record<string, string> = {
      'Leg Press': 'MX100 Dumbbell Goblet Squat',
      'Lat Pulldown': 'Cable Pulley Lat Pulldown',
    };
    return map[ex] || ex;
  }),
}));

describe('Workout Workflow Integration', () => {
  it('should generate a workout queue from a focus message', async () => {
    const initialState = {
      messages: [new HumanMessage("Push Day")],
      timeRemaining: 45
    };
    
    const finalState = await graph.invoke(initialState);
    
    expect(finalState.workoutQueue.length).toBeGreaterThan(0);
    // Check if machine exercises were swapped
    const exercises = finalState.workoutQueue.map((ex: any) => ex.exercise_name);
    expect(exercises).toContain('MX100 Dumbbell Goblet Squat'); // Swapped from Leg Press
    expect(exercises).toContain('Cable Pulley Lat Pulldown'); // Swapped from Lat Pulldown
  });
});
