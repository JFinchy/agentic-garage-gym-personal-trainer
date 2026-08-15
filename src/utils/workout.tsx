import { createServerFn } from '@tanstack/react-start';
import { graph } from '../graph/workflow';
import { BaseMessage, HumanMessage } from '@langchain/core/messages';
import { getProfile } from '../api/profile';
import { getProgramDayById } from '../api/programs';
import db from '../db';

// LangGraph state carries BaseMessage class instances, which TanStack Start's RPC
// serializer (seroval) can't cross the server-function boundary with. Reduce to plain
// {role, content} objects for the client; LangChain's message reducer coerces them
// back into real message instances the next time they're passed into graph.invoke().
function serializeMessages(messages: BaseMessage[]) {
  return messages.map((m) => ({ role: m._getType(), content: m.content }));
}

export const initializeWorkout = createServerFn({ method: 'POST' })
  .inputValidator((data: { focus?: string; timeLimit: number; programDayId?: number }) => data)
  .handler(async ({ data }) => {
    const { timeLimit, programDayId } = data;

    // A scheduled program day (if any) supplies the day's focus, overriding free-typed focus.
    const programDay = programDayId ? getProgramDayById(programDayId) : undefined;
    const focus = programDay?.focus || data.focus || 'General';
    console.info(`Initializing workout for ${focus} with ${timeLimit} mins limit...`);

    // Create a new session in SQLite
    db.prepare('INSERT INTO Sessions (focus) VALUES (?)').run(focus);

    // The persisted equipment profile (if set) overrides WorkoutState's hardcoded default.
    const profile = getProfile();

    // 2. Invoke LangGraph
    const initialState: any = {
      messages: [new HumanMessage(focus)],
      timeRemaining: timeLimit,
      programDayId: programDayId ?? null,
    };
    if (profile && profile.equipment.length > 0) {
      initialState.environment = { equipment: profile.equipment };
    }

    const finalState = await graph.invoke(initialState);
    return {
      queue: finalState.workoutQueue,
      state: {
        messages: serializeMessages(finalState.messages),
        timeRemaining: finalState.timeRemaining,
        environment: finalState.environment,
        workoutQueue: finalState.workoutQueue,
        programDayId: finalState.programDayId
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
        messages: serializeMessages(nextState.messages),
        timeRemaining: nextState.timeRemaining,
        environment: nextState.environment,
        workoutQueue: nextState.workoutQueue,
        programDayId: nextState.programDayId
      }
    };
  });
