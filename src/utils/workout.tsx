import { createServerFn } from '@tanstack/react-start';
import { graph } from '../graph/workflow';
import { HumanMessage } from '@langchain/core/messages';
import db from '../db';

export const initializeWorkout = createServerFn({ method: 'POST' })
  .inputValidator((data: { focus: string; timeLimit: number }) => data)
  .handler(async ({ data }) => {
    const { focus, timeLimit } = data;
    console.info(`Initializing workout for ${focus} with ${timeLimit} mins limit...`);
    
    // Create a new session in SQLite
    db.prepare('INSERT INTO Sessions (focus) VALUES (?)').run(focus);
    
    // 2. Invoke LangGraph
    const initialState = {
      messages: [new HumanMessage(focus)],
      timeRemaining: timeLimit,
    };
    
    const finalState = await graph.invoke(initialState);
    return {
      queue: finalState.workoutQueue,
      state: {
        messages: finalState.messages,
        timeRemaining: finalState.timeRemaining,
        environment: finalState.environment,
        workoutQueue: finalState.workoutQueue
      }
    };
  });

export const processSetFeedback = createServerFn({ method: 'POST' })
  .inputValidator((data: { transcript: string; currentState: any }) => data)
  .handler(async ({ data }) => {
    const { transcript, currentState } = data;
    console.info(`Processing feedback: ${transcript}`);
    
    const nextState = await graph.invoke({
      ...currentState,
      messages: [...currentState.messages, new HumanMessage(transcript)]
    });

    return {
      queue: nextState.workoutQueue,
      state: {
        messages: nextState.messages,
        timeRemaining: nextState.timeRemaining,
        environment: nextState.environment,
        workoutQueue: nextState.workoutQueue
      }
    };
  });
