import { describe, it, expect, vi, beforeEach } from 'vitest';
import { feedbackNode } from './nodes';
import db from '../db';
import { HumanMessage } from '@langchain/core/messages';

// Mock ChatGoogleGenerativeAI
vi.mock('@langchain/google-genai', () => {
  return {
    ChatGoogleGenerativeAI: class {
      withStructuredOutput = vi.fn().mockReturnValue({
        invoke: vi.fn().mockResolvedValue({
          actual_reps: 8,
          weight: 135,
          rpe: 8,
          notes: "Felt strong today."
        })
      });
    }
  };
});

describe('feedbackNode', () => {
  beforeEach(() => {
    // Clear the Sets table before each test
    db.prepare('DELETE FROM Sets').run();
  });

  it('should parse transcript and insert feedback into the database', async () => {
    const state = {
      messages: [new HumanMessage("Did 8 reps at 135, RPE 8. Felt strong today.")],
      workoutQueue: [
        { exercise_name: 'Bench Press', target_reps: 10, weight: 135, muscle_group: 'Chest' },
        { exercise_name: 'Overhead Press', target_reps: 10, weight: 95, muscle_group: 'Shoulders' }
      ],
      environment: {
        equipment: ["barbell"]
      },
      timeRemaining: 45,
      weeklyVolume: {}
    };

    const result = await feedbackNode(state as any);

    // Verify database insertion
    const row = db.prepare('SELECT * FROM Sets WHERE exercise_name = ?').get('Bench Press') as any;
    expect(row).toBeDefined();
    expect(row.actual_reps).toBe(8);
    expect(row.weight).toBe(135);
    expect(row.rpe).toBe(8);
    expect(row.notes).toBe("Felt strong today.");

    // Verify contextual message
    expect(result.messages[0].content).toContain("Logged 8 reps of Bench Press at 135 lbs (RPE 8).");
    expect(result.messages[0].content).toContain("Next up: Overhead Press.");

    // Verify workoutQueue update
    expect(result.workoutQueue.length).toBe(1);
    expect(result.workoutQueue[0].exercise_name).toBe('Overhead Press');
  });

  it('should return workout complete when it is the last exercise', async () => {
    const state = {
      messages: [new HumanMessage("Did 8 reps at 135, RPE 8. Felt strong today.")],
      workoutQueue: [
        { exercise_name: 'Bench Press', target_reps: 10, weight: 135, muscle_group: 'Chest' }
      ],
      environment: {
        equipment: ["barbell"]
      },
      timeRemaining: 45,
      weeklyVolume: {}
    };

    const result = await feedbackNode(state as any);

    expect(result.messages[0].content).toContain("Workout complete!");
    expect(result.workoutQueue.length).toBe(0);
  });
});
