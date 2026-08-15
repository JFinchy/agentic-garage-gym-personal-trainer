# Implementation Plan: Personalized Programs & Calendar

## Goal
Capture the user's actual equipment once, propose a multi-week program grounded in it, let the user iterate on the proposal via chat (text or voice) until they confirm, then track progress against it on a calendar. Session generation and logging pull from the active program instead of a freely-typed focus string.

## Tasks
1. [x] Persist an equipment profile (`UserProfile` table + `src/api/profile.ts`).
2. [x] Fix `swapExerciseForGarage` (`src/rag/retrieval.ts`) to actually gate on available equipment instead of ignoring the parameter — found during this track's design, was silently broken since the original RAG track.
3. [x] Multi-week program data model (`Programs`/`ProgramDays` tables + `src/api/programs.ts`), with deterministic even-spaced scheduling (`src/utils/dates.ts`) and unit tests for the date-expansion algorithm.
4. [x] Iterative program proposal via a plain structured-output LLM call (`src/api/programPlanner.ts`) — deliberately not a LangGraph graph; the propose/revise loop has no branching, and a graph would force the `BaseMessage`/serialization friction already hit in the workout flow.
5. [x] Program planning UI (`src/routes/program.tsx`): equipment intake → proposal chat (text + mic via extracted `useSpeechInput` hook) with an explicit "Start This Program" button (never inferred from chat text) → calendar view.
6. [x] Wire equipment + today's scheduled focus into `initializeWorkout`/`routineGeneratorNode`, and link session completion back to the calendar (`completeProgramDay`) via a new `programDayId` field on `WorkoutState`.

## Verification
- `src/api/programs.test.ts` — unit tests for the date-expansion algorithm.
- Live walkthrough via Claude-in-Chrome: equipment intake → real Gemini-generated proposal grounded in that equipment → refinement turn genuinely changed the proposal (4-day Upper/Lower → 3-day Full Body) → confirmed program persisted 24 correctly-dated `ProgramDays` rows → "Start Today's Session" produced a routine using only the selected equipment (no MX100 dumbbell exercises since dumbbells weren't in the profile).
- Direct check: `swapExerciseForGarage('Leg Press', ['barbell'])` no longer swaps (no MX100 dumbbells in the list); `swapExerciseForGarage('Leg Press', ['MX100 dumbbells'])` still does.
