# Research Findings: Strictly-Typed Schema-Driven UI & Advanced Constraints

## 1. Strictly-Typed Schema-Driven UI & Escape Hatches (FR-006)

**Decision**: Implement a custom metadata rendering engine (`ProTable`, `ProForm`) driven by a strict, generics-based TypeScript interface `ProSchema<RecordType>`, exposing a `render?: (text, record) => ReactNode` slot.
**Rationale**: 
1. A `ProSchema` array allows declaring a field *once*, which the engine uses to automatically render the Table column, Search filter, and Forms.
2. In light of the strict ban on `any` (FR-005), the generic `<RecordType>` allows the engine to strictly infer field names.
3. **Escape Hatch**: To prevent the Schema API from bloated with a hundred configuration booleans, the `render` slot provides a functional escape hatch. If a business requirement dictates drawing a chart inside a table cell, the developer uses the `render` slot to inject standard JSX, bypassing the automatic string/tag rendering while keeping the surrounding schema benefits.

## 2. Dependency Management & Testing (FR-007, FR-008, FR-009)

**Decision 1 (Versions)**: Transition from unpinned `latest` installs to exact `^` or strict versions inside `package.json`, relying on CI tests to govern upgrades (e.g., Renovate bots).
**Rationale**: Blindly tracking `latest` at build time breaks deterministic environments. Pinned versions guarantee repeatability, while Renovate ensures the project never stagnates.

**Decision 2 (Testing)**: Adopt Vitest/React Testing Library to run Snapshot Tests on `ProTable`/`ProForm` and Unit Tests on `useTableEngine`.
**Rationale**: Because `ProTable` dynamically generates massive amounts of Ant Design DOM based on a tiny schema array, a single change to the core engine could invisibly alter fifty pages. Snapshot testing instantly detects these unintended DOM mutations.

**Decision 3 (Styling)**: Enforce `.module.css` (CSS Modules) across the `packages/ui` library.
**Rationale**: Ant Design handles 90% of styling. For the remaining 10% structural layout of the engine, using inline `style={{}}` destroys performance and maintainability. CSS Modules provide localized scoping without the overhead of heavy runtime CSS-in-JS libraries.

## 3. Directory Colocation & Boundaries 

**Decision 1 (Colocation)**: All related files (Component, Schema, CSS Module, Tests, GraphQL queries, and `*.mock.ts`/`*.fixtures.ts`) MUST be colocated in the same feature directory, not scattered by file type.
**Rationale**: Eliminates developers wasting time jumping between `src/schemas/`, `src/queries/`, and `src/pages/`. Feature deletion or extraction becomes as simple as deleting one folder. Providing colocated mocks enables localized TDD testing.

**Decision 2 (Strict Boundaries)**: `apps/` CAN import from `packages/`, but `packages/` MUST NOT import from `apps/`. `packages/ui` MUST be purely presentational Component libraries avoiding business logic.
**Rationale**: Prevents cyclic dependencies and domain bleeding. Ensures the `packages/ui` module remains universally reusable and decoupled from specific application implementations or GraphQL hook states.
