# Implementation Plan: Nippard RAG Engine

## Goal
Implement the RAG logic to retrieve fitness principles and swap machine exercises for garage equipment.

## Tasks
1. [x] Implement \`src/rag/retrieval.ts\` to load and query HNSWLib.
2. [ ] Create a prompt template for "Nippard" hypertrophy principles.
3. [x] Implement exercise swapping logic based on available equipment.
4. [x] Write unit tests for retrieval and exercise mapping.

## Verification
- Run tests to confirm correct mapping of machine exercises (e.g., "Leg Press" -> "Dumbbell Goblet Squat").
