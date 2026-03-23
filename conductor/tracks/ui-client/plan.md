# Implementation Plan: Frontend & Voice UI

## Goal
Build the workout orchestrator UI with voice integration (STT/TTS) and metronome audio.

## Tasks
1. [x] Connect \`initializeWorkout\` server function to the graph.
2. [x] Implement \`processSetFeedback\` server function using the graph.
3. [x] Build the Orchestrator React component to manage session state.
4. [x] Integrate Web Speech API for TTS (reading cues) and STT (logging reps).
5. [x] Implement the Tempo metronome using the Web Audio API.

## Verification
- Manually verify voice cues are audible.
- Confirm verbal "Done" updates the UI and moves to the next set.
