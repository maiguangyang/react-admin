# Implementation Plan: Enterprise Architecture Refactoring

**Branch**: `001-refactor-system` | **Date**: 2026-03-02 | **Spec**: [specs/001-refactor-system/spec.md](spec.md)
**Input**: Feature specification from `/specs/001-refactor-system/spec.md`

## Summary

The goal of this feature is to structurally reorganize the `react-admin` project into a scalable Monorepo-like architecture (separating `core`, `ui`, and `apps`) while fully adopting a Schema-Driven UI rendering engine. This engine will take pure data schemas (JSON/objects) and automatically produce complex Antd-based tables and forms. Furthermore, the remaining vestiges of global UI state (`hox` tables) and dynamic string GraphQL queries will be completely eradicated, enforcing a boundary of 100% strict TypeScript typing. Support for custom escape hatches, snapshot testing, CSS Modules, pinned semantic versions, and strict component colocation (including mock files) with strict layer boundaries are integrated into this foundational rewrite.

## Technical Context

**Language/Version**: TypeScript (Latest Base Pinned)
**Primary Dependencies**: React, Vite, Ant Design, Apollo Client, `@graphql-codegen/client-preset` (All tracked to "Latest Stable" but **Pinned** in package.json)
**Storage**: N/A for this refactoring
**Testing**: ESLint (Latest Flat Config), TypeScript Compiler (`tsc -b`), Jest/Vitest for Core Hooks & Snapshot Testing
**Target Platform**: Web application (Admin Dashboard)
**Project Type**: Single/web (transitioning to internal modular packages)
**Performance Goals**: N/A
**Constraints**: 
1. strictly 0 TS errors and 0 Lint warnings. 
2. **Strict TypeScript enforcement**: Usage of `any` or implicit loose types is absolutely prohibited (FR-005). 
3. **Escape Hatches**: Schema engine must expose `render` slots for non-standard UI (FR-006).
4. **CSS Modules**: Inline styles are banned. Use CSS Modules for custom styling (FR-009).
5. **Colocation & Boundaries**: All feature files (including `*.mock.ts`) must sit in the same domain folder. `packages/` must not import from `apps/` (Constitution 2.7).
**Scale/Scope**: Fundamental architectural overhaul affecting filesystem layout, list/form page abstractions, strict code typing, comprehensive testing, and API bindings.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **Data-Driven by GraphQL**: Maintained. Enforcement of `@graphql-codegen` will block any dynamic string building.
- **Schema-Driven UI**: Enforced. Moving from hard-coded JSX pages to Schema-based generation, with defined Escape Hatches for flexibility.
- **Local State Over Global**: Enforced. Eradicating `hox` globally for UI transient state.
- **Typing & Compilation**: Enforced. Zero-tolerance policy on compiler errors. Explicit ban on `any` applied globally.
- **Testing & Styling**: Enforced. Mandating CSS Modules and Jest/Vitest snapshots.
- **Pinned Dependencies**: Enforced. Moving from blind 'latest' to semantic pinning with Renovate/CI strategies.
- **Directory Colocation & Boundaries**: Enforced. Adopting the exact tree structure and bi-directional restrictions from Const. 2.7.

## Project Structure

### Documentation (this feature)

```text
specs/001-refactor-system/
├── plan.md              # This file
├── research.md          # Output: Architecture decisions on typing, pinning, slots, colocation and testing
├── data-model.md        # Output: Definition of the strictly-typed ProSchema interface
├── quickstart.md        # Output: Guide on how to write a new page using the Schema engine
└── contracts/           # N/A
```

### Source Code (repository root)

```text
react-admin-core/
├── .agent/                 # AI 上下文与系统宪章
├── specs/                  # 各个 Feature 的规格书、计划与任务
├── packages/
│   ├── core/               # 底层工具：GraphQL Client, 通用 Hooks
│   └── ui/                 # 业务无关组件库：定制的纯 UI Base Component
└── apps/
    └── admin/              # 实际的后台应用界面
        ├── src/
        │   ├── assets/
        │   ├── components/ # 业务通用组件 (e.g. Layout, AuthGuard)
        │   ├── pages/      # 业务页面 (按照领域划分，如 /project, /user)
        │   │   └── project/
        │   │       ├── index.tsx         # 入口仅仅是引入 Table + Schema
        │   │       ├── project.graphql   # 接口定义 (自动生成 hooks)
        │   │       ├── project.schema.ts # 页面元素的配置
        │   │       ├── project.mock.ts   # 测试夹具与 Mock 数据
        │   │       └── index.module.css  # 专属样式
        │   ├── router/     # 路由配置层
        │   └── constants/
        ├── package.json
        └── vite.config.ts
```

**Structure Decision**: Converting the flat single-project layout into an internally modular layout to enforce dependency constraints between pure UI and business logic (`packages/` vs `apps/`). Additionally, inside `apps/admin/src/pages`, a strict **Colocation** strategy is employed where a feature's component, schema, UI styles, mocks, and data queries live in the exact same directory (as mandated by Constitution Section 2.7).

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| None | N/A | N/A |
