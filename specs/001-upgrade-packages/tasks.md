---
description: "Task list for upgrading package dependencies"
---

# Tasks: Package Dependency Upgrades

**Input**: Design documents from `/specs/001-upgrade-packages/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, quickstart.md

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [x] T001 Execute `npx npm-check-updates -u` inside the root directory to upgrade top-level dependencies in `/package.json`.
- [x] T002 Execute `yarn install` in the root directory to install updated packages and lockfile resolution.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T003 Execute ESLint baseline validation (`yarn lint`) in the root directory to identify configuration schema changes migrating from eslint v9 to v10. Fix config structures if necessary.

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Local Development (Priority: P1) 🎯 MVP

**Goal**: Developers must be able to securely and stably run the system locally using the latest package versions without experiencing crashes or breaking changes from legacy packages.

**Independent Test**: Can be fully tested by running the local development server and verifying that the web interface loads without critical console errors.

### Implementation for User Story 1

- [x] T004 [US1] Attempt to start the development server via `yarn dev` to catch immediate fatal crash logs in Vite/React.
- [x] T005 [P] [US1] Resolve TypeScript errors (`yarn tsc -b`) in `src/pages/` and `src/components/` induced by `antd` v5 to v6 UI breaking changes.
- [x] T006 [P] [US1] Resolve TypeScript errors in `src/services/` and `src/hooks/` induced by `@apollo/client` and `graphql` strict typing updates.
- [x] T007 [P] [US1] Resolve syntax and compilation issues exposed by ESLint v10 codebase sweep (`yarn lint --fix`).
- [x] T008 [US1] Final manual boot sequence check. Open localhost to verify layout and API fetching operates normally.

**Checkpoint**: At this point, User Story 1 should be fully functional and testable independently

---

## Phase 4: User Story 2 - Production Build (Priority: P1)

**Goal**: The CI/CD pipeline or release manager must be able to securely build the automated release payload using the updated packages.

**Independent Test**: Can be fully tested by running the production build command and verifying the build output is generated successfully without fatal errors.

### Implementation for User Story 2

- [x] T009 [US2] Execute production build via `yarn build` in the root directory to catch any minification, Rollup, or Vite peer-dependency issues.
- [x] T010 [US2] If rollup/vite compilation fails, analyze missing imports, chunk errors, or plugin mismatches in `vite.config.ts` or package resolutions and patch them.

**Checkpoint**: At this point, User Stories 1 AND 2 should both work independently

---

## Phase N: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [x] T011 [P] Ensure strictly 0 compiler errors reported via `yarn tsc -b` globally across `src/`.
- [x] T012 [P] Ensure strictly 0 code style and unused variable warnings reported via `yarn lint` globally across `src/`.
- [x] T013 Final runtime check to guarantee network connections and error boundaries in `src/services/apollo_service.ts` remain stable in production mode previews.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3+)**: All depend on Foundational phase completion
  - User Story 1 must be completed to ensure the developer environment works.
  - User Story 2 can follow closely testing the prod artifacts.
- **Polish (Final Phase)**: Depends on all desired user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Foundational (Phase 2) - No dependencies on other stories
- **User Story 2 (P1)**: Depends loosely on User Story 1 stabilizing the baseline TS definitions before compiling the final production output.

### Parallel Opportunities

- All Setup tasks must be sequential (update packages, then install, then check configs).
- Fixing UI and API type warnings inside US1 (`T005`, `T006`, `T007`) can happen completely in parallel across the `src/` directory.

### Implementation Strategy

1. Execute Phase 1 and 2 to upgrade global tooling and `yarn.lock`. 
2. Step through Phase 3 to fix API and typing differences. Start the `yarn dev` server.
3. Once stable, transition to `yarn build` and fix chunk failures.
4. Conclude with static analysis polish.
