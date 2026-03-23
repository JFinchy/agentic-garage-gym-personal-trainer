# Implementation Plan: Advanced Feedback Parsing

## Goal
Enhance the \`feedbackNode\` to use an LLM to parse voice transcripts into structured data and update the SQLite database.

## Tasks
1. [x] Define a structured output schema (Zod) for workout feedback (reps, weight, rpe, notes).
2. [x] Update \`src/graph/nodes.ts\` to use ChatOpenAI to parse the transcript based on the schema.
3. [x] Implement the database update logic in the \`feedbackNode\` to save the set to the \`Sets\` table.
4. [x] Return a contextual response from the assistant based on the parsed data.
5. [x] Write unit tests for the parsing logic with various transcript examples.

## Verification
- Run tests to confirm "8 reps at 135, felt like a 7" is correctly parsed into JSON and logged to DB.
