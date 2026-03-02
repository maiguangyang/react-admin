<!--
 * @Author: Marlon.M
 * @Email: maiguangyang@163.com
 * @Date: 2026-03-02 13:44:32
-->
---
description: "Task list for Enterprise Architecture Refactoring"
---

# Tasks: Enterprise Architecture Refactoring

**Input**: Design documents from `/specs/001-refactor-system/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, quickstart.md

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

---

## Phase 1: Setup (Monorepo Init & Version Pinning)

**Purpose**: Establish physical boundaries and strictly pin dependencies (FR-007)

- [x] T001 [P] [US1] Create directory structure for packages (strict boundaries): `packages/core/types`, `packages/core/hooks`, `packages/ui/components`.
- [x] T002 [P] [US1] Create directory structure for apps (Colocation ready): `apps/admin/src/pages/project`.
- [x] T003 Configure Vite/TypeScript aliases (`@packages/*`, `~@/*`) in `tsconfig.json` and `vite.config.ts`.
- [x] T004 Review `package.json` to ensure React, Vite, Antd, and Apollo are strict-version pinned (removing `^` if necessary) to enable deterministic CI upgrades (FR-007).

---

## Phase 2: Foundational (Schema Core & Escape Hatches)

**Purpose**: Build the strongly-typed core engines, including Escape Hatches and CSS Modules. No `any` allowed (FR-005, FR-006, FR-009).

**⚠️ CRITICAL**: No user story work can begin until this phase is complete. Cannot import from `apps/` (Const. 2.7).

- [x] T005 [P] [US2] Define the strictly-typed generic `ProSchema<RecordType>` interface in `packages/core/types/schema.ts` including the `render?:` Escape Hatch (FR-006).
- [x] T006 [P] [US3] Implement `useTableEngine` hook in `packages/core/hooks/useTableEngine.ts` to replace `hox` globally shared states.
- [x] T007 [US2] Implement `<ProTable>` layout component in `packages/ui/components/ProTable.tsx`. Must use `ProTable.module.css` for structural styling; inline styles prohibited (FR-009).
- [x] T008 [US2] Implement `<ProForm>` engine component in `packages/ui/components/ProForm.tsx` handling Escape Hatch forms. Must use `ProForm.module.css` (FR-009).

**Checkpoint**: Core UI engines are built with strict TS generic typing.

---

## Phase 3: Automated Testing Framework (Priority: P0)

**Goal**: Establish the testing safety net mandated by FR-008 before touching actual application pages.

### Tests for the Foundation

- [x] T009 [P] Write unit tests for `useTableEngine` in `packages/core/hooks/__tests__/useTableEngine.test.ts` verifying pagination/filter state isolation.
- [x] T010 [P] Write Jest/Vitest snapshot tests for `<ProTable>` and `<ProForm>` in `packages/ui/components/__tests__/ProTable.test.tsx` checking that diverse `ProSchema` configurations yield stable DOM trees.

**Checkpoint**: Refactored logic is now secured by automated tests.

---

## Phase 4: User Story 4 - Strict GraphQL Contract Layer (Priority: P2)

**Goal**: Establish the typed data hooks before binding them to the Schema engines, acting within the Colocation boundary.

### Implementation for User Story 4

- [x] T011 [P] [US4] Write the static GraphQL queries (`GET_PROJECTS`, `CREATE_PROJECT`, etc.) for the Project module into `apps/admin/src/pages/project/project.graphql` using the strictly colocated `graphql` tag standards.
- [x] T012 [US4] Execute `@graphql-codegen` script to generate the typed hooks into `~@/__generated__/gql`.

**Checkpoint**: Data layer is now strictly typed.

---

## Phase 5: User Story 2 & 3 - Schema-Driven UI & Local State Migration (Priority: P1)

**Goal**: Refactor the actual project pages to use the new `ProTable`/`ProForm` engines, verifying local state isolation and strictly-typed DOM configurations using Colocated files.

### Implementation for User Stories 2 & 3

- [x] T013 [P] [US2] Define the colocated `project.mock.ts` fixture file in `apps/admin/src/pages/project/project.mock.ts` to support isolated local rendering.
- [x] T014 [P] [US2] Define the colocated `projectSchema` array in `apps/admin/src/pages/project/project.schema.ts`. Verify that TS compiler infers keys via `<ProjectRecordType>`. Include at least one `render` Escape Hatch usage if applicable.
- [x] T015 [P] [US2] Define the colocated CSS Modules styling in `apps/admin/src/pages/project/index.module.css`.
- [x] T016 [US2/US3] Rewrite `apps/admin/src/pages/project/index.tsx` to instantiate `<ProTable>` using the colocated `project.schema.ts`, `project.mock.ts`, and the typed hooks generated from `project.graphql`.
- [x] T017 [P] [US2] Rewrite `apps/admin/src/pages/project/add.tsx` and `edit.tsx` (or their colocated equivalents) to utilize the `<ProForm>` component.

**Checkpoint**: Project Management is fully ported to the new architecture, obeying 100% of the Colocation and Boundary constraints.

---

## Phase N: Polish & Cross-Cutting Concerns

**Purpose**: System-wide cleanup and validation of the Constitution rules.

- [x] T018 Execute full typecheck validation (`yarn tsc -b`) to ensure zero compilation or `any` type violations (FR-005).
- [x] T019 Execute full ESLint checking (`yarn lint`) to enforce boundaries (ensuring `packages/` cannot import `apps/`).
- [x] T020 Execute snapshot and unit test suites to confirm passing status (FR-008).
- [x] T021 Attempt to build for production (`yarn build`) to verify path aliases.
