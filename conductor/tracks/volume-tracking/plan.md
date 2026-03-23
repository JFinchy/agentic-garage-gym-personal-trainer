# Implementation Plan: Volume Tracking & Catch-up

## Goal
Implement the logic to track muscle group volume over a rolling 7-day window and automatically inject missed exercises into new sessions.

## Tasks
1. [x] Implement a utility to calculate completed sets per muscle group for the last 7 days from the \`Sets\` table.
2. [x] Define "Target Volume" thresholds for major muscle groups (Chest, Back, Quads, etc.).
3. [x] Update \`routineGeneratorNode\` in \`src/graph/nodes.ts\` to identify under-trained muscle groups.
4. [x] Implement the "Catch-up" logic to prepend 1-2 sets of missed volume to the \`workoutQueue\`.
5. [x] Write unit tests verifying that missed volume correctly triggers prepended exercises.

## Verification
- Mock a database state with 0 sets for "Back" in 7 days.
- Initialize a "Push Day" session.
- Confirm the \`workoutQueue\` starts with a Back exercise (e.g., Lat Pulldown) before the Push exercises.
