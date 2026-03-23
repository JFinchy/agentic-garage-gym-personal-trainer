# Implementation Plan: Orchestrator & State Machine

## Goal
Implement the LangGraph state machine to manage workout sessions, handle user feedback, and coordinate the workout flow.

## Tasks
1. [x] Define the \`WorkoutState\` annotation.
2. [x] Implement the \`Routine_Generator_Node\` using the RAG engine.
3. [x] Implement the \`Feedback_Node\` to update SQLite and calculate next sets.
4. [x] Compile the graph and export for use in server functions.
5. [x] Write integration tests for the full graph flow (init -> feedback -> next set).

## Verification
- Run tests to confirm a full "mock" session: Init with focus -> Process feedback -> Receive updated queue.
