# Implementation Plan: Refactor Architecture around Codebase Analysis

**Branch**: `001-refactor-architecture` | **Date**: 2026-03-02 | **Spec**: [specs/001-refactor-architecture/spec.md](spec.md)
**Input**: Feature specification from `/specs/001-refactor-architecture/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command.

## Summary

This architecture refactor replaces brittle, dynamically constructed GraphQL queries with statically generated, strictly typed hooks using `@graphql-codegen/client-preset`. It decouples API data fetching from UI table column definitions and localizes table state management (pagination, filters) to avoid the cross-page pollution currently caused by `hox` singletons. Additionally, error handling in `apollo_service.ts` will be standardized around codes rather than message substrings, and the `table_service.tsx` wrapper will be made more flexible regarding CRUD actions.

## Technical Context

**Language/Version**: TypeScript, React 19  
**Primary Dependencies**: Vite, `@apollo/client`, `antd` (v5), `@graphql-codegen/client-preset`, `react-router-dom` (v7)  
**Storage**: LocalStorage (via `utils/localStorage.cookie.ts`)  
**Testing**: `eslint`, `tsc` (TypeScript compiler)  
**Target Platform**: Web Browser (Admin Dashboard)
**Project Type**: Single Page Application (SPA) Web Frontend  
**Performance Goals**: N/A for this specific refactoring, though statically compiled GraphQL hooks perform slightly faster than runtime string templating.  
**Constraints**: Must not break existing UI layouts; the refactoring must be completely contained within the `src/hooks` and `src/services` layers.  
**Scale/Scope**: Impacts all list/detail pages using the current `useGraphql` and `useTableList` hooks.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- [x] **Local State Over Global**: Table states must use `useState`/`useReducer` rather than `hox` stores.
- [x] **Decoupling Data and UI**: GraphQL queries must not be generated backward from Antd `columns.dataIndex`.
- [x] **Static GraphQL Types**: Replaces dynamic `query ${name}` strings with `graphql-codegen` generated typed hooks.
- [x] **Error Handling**: Uses `extensions.code` or HTTP status instead of string `.includes()`.
- [x] **Component Flexibility**: `table_service.tsx` is less intrusive, removing forced hardcoded `navigate('add')`.

## Project Structure

### Documentation (this feature)

```text
specs/001-refactor-architecture/
├── plan.md              # This file
├── research.md          # Output: GraphQL Codegen strategies for Vite/React
├── data-model.md        # Phase 1 output
├── quickstart.md        # Output: How developers write new tables after the refactor
└── contracts/           # N/A for this refactoring since we depend on external backend schema
```

### Source Code Location

```text
src/
├── hooks/
│   ├── useTableList.ts      # Modified: Remove hox, remove ExtractColumnIndex, use local state
│   └── useGraphql.tsx       # Modified/Deprecated: Transition away from string templates
├── services/
│   ├── apollo_service.ts    # Modified: Refactor ErrorLink handling
│   └── table_service.tsx    # Modified: Make action buttons configurable
└── pages/                   # To be partially refactored to use the new local table state hook
```

**Structure Decision**: The frontend structure remains fundamentally the same, with the heavy lifting occurring in the `hooks` and `services` directories.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| None      | N/A        | N/A |
