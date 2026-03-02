---

description: "Task list for Refactor Architecture around Codebase Analysis"
---

# Tasks: Refactor Architecture around Codebase Analysis

**Input**: Design documents from `/specs/001-refactor-architecture/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, quickstart.md

**Tests**: The examples below include test tasks. Tests are OPTIONAL - only include them if explicitly requested in the feature specification.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- Paths shown below map to the Web Application (React Admin) single project template layout.

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [x] T001 Inspect existing GraphQL Codegen setup and ensure `@graphql-codegen/client-preset` is correctly configured in `codegen.ts` (or package.json).

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T002 [P] (Addresses US3) Rewrite `src/hooks/useTableList.ts` to implement local `useTableList` hook using `useState`/`useReducer`, completely removing the `hox` store connection for table querying.
- [x] T003 [P] (Addresses US4) Update `src/services/apollo_service.ts` ErrorLink to intercept GraphQL `extensions.code` (e.g., `UNAUTHENTICATED`) and HTTP status codes, removing arbitrary string `.includes()` checks.
- [x] T004 [P] (Addresses US5) Refactor `src/services/table_service.tsx` (specifically `DeleteTableRowsWrapper` and `TableWrapper`) to introduce `toolbarActions` render props and `useDefaultActions` boolean, making CRUD buttons optional.

**Checkpoint**: Foundation ready - UI layer and application logic integration can now begin.

---

## Phase 3: User Story 1 & 2 - Type-Safe Data Fetching & Decoupled UI (Priority: P1) 🎯 MVP

**Goal**: Eradicate string-based dynamic GraphQL generation and implicit data field fetching. Developers must explicitly define fields and compile typed hooks.

**Independent Test**: Compiling via `tsc -b` and verifying the app's Project pages fetch data correctly without invoking the old dynamic strings.

### Implementation for User Story 1 & 2

#### User Story 1 (US1): Static Query Foundation (Project Module MVP)
- [x] T005 [P] Create statically typed GraphQL queries and fragments using `gql` tags for the Project list page in `src/pages/project/index.tsx` (or adjacent files).
- [x] T006 [P] Create statically typed GraphQL queries and mutations for `add.tsx`, `edit.tsx`, and `detail.tsx` within `src/pages/project/`.
- [~] T007 (Skipped) Execute script `npm run compile` to process written `gql` tags and generate strictly typed React hooks. *(Skipped because backend is unreachable; using temporary @apollo/client fallback).*

#### User Story 2 (US2): Table State & UI Decoupling (Project Module MVP)
- [x] T008 [P] Update `src/pages/project/index.tsx` to consume the generated static query hook and the new local `useTableList` hook, explicitly mapping query data to Antd Table columns without relying on `ExtractColumnIndex`.
- [x] T009 [P] Update `add.tsx`, `edit.tsx`, and `detail.tsx` within `src/pages/project/` to use their respective strongly typed generated hooks./queries instead of the generic string ones.

**Checkpoint**: At this point, the primary core views of the admin panel are operating with full GraphQL type safety and independent local table state.

---

## Phase 4: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories and system-wide cleanup.

- [x] T010 [P] Deprecate old dynamic hooks by appending `@deprecated` JSDoc to the `useGraphql` exported function inside `src/hooks/useGraphql.tsx` (or safely delete it if all references across the app are replaced).
- [x] T011 [P] Delete `ExtractColumnIndex` and legacy default mock data utilities from `src/hooks/useTableList.ts` that tied table configurations to GraphQL queries.
- [x] T012 Run TypeScript compiler validation (`tsc -b`) and ESLint (`npm run lint`) across the whole `src/` directory to ensure no old imports break the build.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: Can start right away.
- **Foundational (Phase 2)**: Depends on codegen configuration readiness. Modifies key global components.
- **User Stories (Phase 3+)**: Modifies feature pages. Depends on new hooks and wrapper functionality provided in Foundational Phase.
- **Polish (Final Phase)**: Deprecates and deletes old code, MUST wait until all references are updated.

### Parallel Opportunities

- Within **Phase 2**, tasks for `useTableList.ts`, `apollo_service.ts`, and `table_service.tsx` can all be executed completely in parallel as they touch orthogonal areas.
- Within **Phase 3**, GraphQL query authoring for the list (`index.tsx`) versus detailed views (`add.tsx`, `edit.tsx`) can be done in parallel before compilation.

---

## Implementation Strategy

### MVP First

1. Complete Setup + Foundational (which fulfills the requirements for US3, US4, US5).
2. Stop and compile: verify `apollo_service.ts` errors compile correctly and `useTableList` functions locally for basic state.
3. Migrate `project` management module to the new patterns (US1 + US2).
4. Run `tsc -b` to validate strict typing success.
