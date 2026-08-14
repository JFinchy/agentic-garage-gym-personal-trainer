# Tracks Registry

| Track ID | Title | Status | Link |
|----------|-------|--------|------|
| setup    | Project Initialization & Baseline | In Progress | [./tracks/setup/index.md](./tracks/setup/index.md) |
| rag-engine | Nippard RAG Engine Implementation | Completed | [./tracks/rag-engine/index.md](./tracks/rag-engine/index.md) |
| orchestrator | Voice Orchestration & State Machine | In Progress | [./tracks/orchestrator/index.md](./tracks/orchestrator/index.md) |
| ui-client | Frontend Implementation | In Progress | [./tracks/ui-client/index.md](./tracks/ui-client/index.md) |
| advanced-feedback | Advanced Feedback Parsing | In Progress | [./tracks/advanced-feedback/index.md](./tracks/advanced-feedback/index.md) |
| volume-tracking | Volume Tracking & Catch-up | In Progress | [./tracks/volume-tracking/index.md](./tracks/volume-tracking/index.md) |

> Note (2026-07-31): All plan.md checklists show every task checked, but code review found real gaps the checklists don't capture: the feedback loop doesn't persist LangGraph state across calls (each `initializeWorkout`/`processSetFeedback` call starts fresh), frontend exercise-queue state isn't synced back to the server, the router uses naive keyword matching ("done") instead of workout-state context, and metronome tempo phase timing overlaps. Statuses above reflect that these tracks have known follow-up work, not that anything is broken outright. See `rag-engine` for the one track verified complete this session.
