# GarageGraph: AI Workout Coach PRD

## Vision
Build a voice-driven, context-aware AI workout orchestrator tailored for a home garage gym.

## Core Features
### 1. The "Nippard" RAG Engine
Translates Jeff Nippard's program prescriptions into garage-viable equivalents.
- Prioritizes barbell and cable pulley movements.
- Swaps machine isolation for MX100 dumbbells.
- Factors in dial-adjustment time.

### 2. Dynamic Volume & Rescheduling
Tracks completed sets per muscle group across a rolling 7-day window.
- Automatically logs "missed volume."
- Injects "catch-up" protocols.

### 3. Voice-Driven Orchestration Loop
Hands-free workout execution.
- AI announces exercise, weight, and cadence via TTS.
- User verbally confirms "Go."
- Client-side metronome tick.
- User verbally logs performance: "Done, got 8 reps, RPE 8."
- AI processes and updates SQLite.
