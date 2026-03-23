import { WorkoutState } from "./state";
import { queryPrinciples, swapExerciseForGarage } from "../rag/retrieval";
import db from "../db";
import { z } from "zod";
import { ChatOpenAI } from "@langchain/openai";
import { getUnderVolumeMuscleGroups } from "../utils/volume";

const FeedbackSchema = z.object({
  actual_reps: z.number().describe("The number of repetitions performed."),
  weight: z.number().describe("The weight used for the set."),
  rpe: z.number().describe("Rate of perceived exertion (1-10)."),
  notes: z.string().describe("Any additional notes from the user."),
});

const llm = new ChatOpenAI({
  modelName: "gpt-4o",
  temperature: 0,
});

const structuredLlm = llm.withStructuredOutput(FeedbackSchema);

const CATCH_UP_EXERCISES: Record<string, string> = {
  Chest: 'Barbell Bench Press',
  Back: 'Dumbbell Row',
  Quads: 'Barbell Squat',
  Hamstrings: 'RDL',
  Shoulders: 'Overhead Press',
  Biceps: 'Dumbbell Curl',
  Triceps: 'Tricep Extension',
  Calves: 'Calf Raise',
};

export async function routineGeneratorNode(state: typeof WorkoutState.State) {
  const lastMessage = state.messages[state.messages.length - 1];
  const focus = lastMessage?.content || "General";
  console.info(`Generating routine for focus: ${focus}`);
  
  // 1. Get principles from RAG (Mock or real)
  const principles = await queryPrinciples(focus as string);
  
  // 2. Generate a routine (Mock logic for now)
  const rawRoutine = [
    { exercise_name: 'Leg Press', target_reps: 8, weight: 135, muscle_group: 'Quads', tempo: '2-1-1' },
    { exercise_name: 'Lat Pulldown', target_reps: 12, weight: 100, muscle_group: 'Back', tempo: '2-1-2' },
  ];
  
  // 3. Swap for garage equipment
  let garageRoutine = rawRoutine.map(ex => ({
    ...ex,
    exercise_name: swapExerciseForGarage(ex.exercise_name, state.environment.equipment)
  }));

  // 4. Volume Catch-up
  const underVolumeGroups = getUnderVolumeMuscleGroups();
  const catchUpSets = underVolumeGroups.map(group => {
    const exercise = CATCH_UP_EXERCISES[group] || 'Compound Movement';
    return {
      exercise_name: swapExerciseForGarage(exercise, state.environment.equipment),
      target_reps: 10,
      weight: 0, // LLM or user can adjust later
      muscle_group: group,
      tempo: '2-1-2',
      isCatchUp: true
    };
  });

  if (catchUpSets.length > 0) {
    console.info(`Adding catch-up sets for: ${underVolumeGroups.join(', ')}`);
    garageRoutine = [...catchUpSets, ...garageRoutine];
  }
  
  return { workoutQueue: garageRoutine };
}

export async function feedbackNode(state: typeof WorkoutState.State) {
  const lastMessage = state.messages[state.messages.length - 1];
  const transcript = lastMessage?.content as string;
  console.info(`Processing feedback node: ${transcript}`);
  
  const currentExercise = state.workoutQueue[0];
  if (!currentExercise) {
    return { messages: [{ role: 'assistant', content: 'No active exercise to log feedback for.' }] };
  }

  // Use LLM to extract data
  const feedback = await structuredLlm.invoke(transcript);
  console.info(`Extracted feedback: ${JSON.stringify(feedback)}`);

  // Get the most recent session
  const latestSession = db.prepare('SELECT id FROM Sessions ORDER BY id DESC LIMIT 1').get() as { id: number } | undefined;
  const sessionId = latestSession?.id;

  // Log to SQLite
  db.prepare(`
    INSERT INTO Sets (session_id, exercise_name, target_reps, actual_reps, weight, rpe, muscle_group, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    sessionId || null,
    currentExercise.exercise_name,
    currentExercise.target_reps,
    feedback.actual_reps,
    feedback.weight,
    feedback.rpe,
    currentExercise.muscle_group,
    feedback.notes
  );
  
  const remainingQueue = state.workoutQueue.slice(1);
  const nextExercise = remainingQueue[0];
  
  let content = `Logged ${feedback.actual_reps} reps of ${currentExercise.exercise_name} at ${feedback.weight} lbs (RPE ${feedback.rpe}).`;
  if (nextExercise) {
    content += ` Next up: ${nextExercise.exercise_name}.`;
  } else {
    content += ` Workout complete!`;
  }

  return { 
    messages: [{ role: 'assistant', content }],
    workoutQueue: remainingQueue
  };
}
