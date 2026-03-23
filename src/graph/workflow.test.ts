import { describe, it, expect } from 'vitest';
import { graph } from './workflow';
import { HumanMessage } from '@langchain/core/messages';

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
