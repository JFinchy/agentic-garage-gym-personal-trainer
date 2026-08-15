# Tracks Registry

| Track ID | Title | Status | Link |
|----------|-------|--------|------|
| setup    | Project Initialization & Baseline | In Progress | [./tracks/setup/index.md](./tracks/setup/index.md) |
| rag-engine | Nippard RAG Engine Implementation | Completed | [./tracks/rag-engine/index.md](./tracks/rag-engine/index.md) |
| orchestrator | Voice Orchestration & State Machine | In Progress | [./tracks/orchestrator/index.md](./tracks/orchestrator/index.md) |
| ui-client | Frontend Implementation | In Progress | [./tracks/ui-client/index.md](./tracks/ui-client/index.md) |
| advanced-feedback | Advanced Feedback Parsing | In Progress | [./tracks/advanced-feedback/index.md](./tracks/advanced-feedback/index.md) |
| volume-tracking | Volume Tracking & Catch-up | In Progress | [./tracks/volume-tracking/index.md](./tracks/volume-tracking/index.md) |
| personalized-programs | Personalized Programs & Calendar | Completed | [./tracks/personalized-programs/index.md](./tracks/personalized-programs/index.md) |

> Note (2026-07-31): All plan.md checklists show every task checked, but code review found real gaps the checklists don't capture: the feedback loop doesn't persist LangGraph state across calls (each `initializeWorkout`/`processSetFeedback` call starts fresh), frontend exercise-queue state isn't synced back to the server, the router uses naive keyword matching ("done") instead of workout-state context, and metronome tempo phase timing overlaps. Statuses above reflect that these tracks have known follow-up work, not that anything is broken outright. See `rag-engine` for the one track verified complete this session.
>
> Update (2026-08-14): Fixed the feedback-loop/frontend-sync gap. Root cause: `initializeWorkout`/`processSetFeedback` in `src/utils/workout.tsx` never included `workoutQueue` in the `state` object handed back to the client, so every `processSetFeedback` call re-invoked the graph with an empty queue and `feedbackNode` always bailed out with "No active exercise." Fixed by including `workoutQueue` in the round-tripped state, and by removing the frontend's separate `currentIndex` bookkeeping in `src/routes/workout.tsx` (the server-trimmed `queue[0]` is now the single source of truth for current exercise). Validated live: a real 3-turn init→feedback→feedback sequence correctly threads state, extracts feedback via Gemini, and trims the queue by exactly one exercise per turn. Router keyword-matching ("done") and metronome tempo phase timing remain open.
