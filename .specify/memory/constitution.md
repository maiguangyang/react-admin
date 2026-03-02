# System Constitution: React Admin Enterprise Architecture

**Last Updated**: 2026-03-02
**Version**: 2.0.0

This constitution defines the inviolable architectural principles, constraints, and patterns for the React Admin project. All AI agents and human developers MUST adhere to these rules when planning, generating, or modifying code.

## 1. Core Architectural Pillars

The system is built upon three non-negotiable pillars:
- **Data-Driven by GraphQL**: All API interactions must flow through statically typed GraphQL schemas.
- **Schema-Driven UI**: High-density pages (like tables and forms) must be generated via configuration metadata, not manual JSX weaving.
- **Local State Over Global Store**: UI transient state (pagination, tabs, modals) belongs in the component tree, not in global singletons.

## 2. Hard Constraints & Rules

### 2.1 Typing & Compilation (The "Zero Tolerance" Rule)
- **Constraint**: The project MUST maintain strictly ZERO TypeScript errors and ZERO ESLint warnings.
- **Validation**: Any code modification MUST pass `yarn tsc -b` and `yarn lint` before being considered complete.
- **Strict Typing Mandatory**: The use of `any` or implicit loose types is **strictly prohibited**. Everything must feature strong TypeScript definitions. If interfacing with legacy untyped libraries, use `unknown` and custom type guards.

### 2.2 Data Fetching & GraphQL
- **Static Queries Only**: Dynamic string concatenation for GraphQL queries (e.g., `` `query ${modelName}` ``) is **BANNED**.
- **Codegen Enforcement**: All GraphQL queries, mutations, and fragments MUST be written using the `gql` tag and compiled via `@graphql-codegen/client-preset`.
- **UI Decoupling**: Data fetching logic MUST explicitly request all required fields in the GraphQL definition. It MUST NOT infer required fields from Ant Design's `columns.dataIndex`.

### 2.3 State Management
- **Global State Restrictions**: Global state (Zustand, Redux, Hox) is reserved ONLY for true global concepts (e.g., Current User Profile, Global Theme, Auth Token).
- **Table/Form State**: Pagination, sorting, filtering, and row selection MUST be managed via local hooks (e.g., localized `useTableList`) or URL search parameters. They MUST NOT pollute global stores.

### 2.4 Component Architecture
- **Configurable Wrappers**: Generic wrappers (like `TableWrapper`) MUST support inversion of control. Hardcoding specific business action buttons (like fixed "Add" and "Delete" endpoints) inside generic wrappers is prohibited. Use render props (e.g., `toolbarActions`) or `children` slots.
- **Schema Separation**: Page configuration (table columns, form field definitions) SHOULD be separated from the React component logic (e.g., into `*.schema.ts` files or pure functions outside the component render cycle).
- **Escape Hatches**: While Schema-Driven UI is the standard, components MUST provide an Escape Hatch (e.g., `render` slots or custom hook injection) to support highly customized JSX for complex, non-standard business requirements (the "10% edge cases") without endlessly bloating the schema configuration API.
- **Colocation**: All related files (Component, Schema, CSS Module, Tests, GraphQL queries, and `*.mock.ts` or `*.fixtures.ts` for local testing) MUST be colocated in the same feature directory, not scattered by file type. 

### 2.5 Testing Standards
- **Hook Testing**: All core business logic and custom React Hooks (e.g., `useTableEngine`) MUST be accompanied by comprehensive Unit Tests.
- **UI Snapshotting**: Critical UI generators and generic wrappers MUST have Snapshot Tests to prevent unintended structural regressions during UI library upgrades.

### 2.6 Styling & CSS Conventions
- **No Inline Styles**: The proliferation of inline `style={{ ... }}` attributes is **strictly prohibited** unless calculating a purely dynamic value (e.g., a progress bar width).
- **CSS Strategy**: All custom styling MUST utilize CSS Modules (`*.module.css`) to prevent global namespace pollution.

### 2.7 Directory Structure (Modular Colocation)
The project MUST adhere to the following architecture to strictly enforce the Colocation and Modularization rules:

- **Strict Boundaries**: `apps/` CAN import from `packages/`, but `packages/` MUST NOT import from `apps/`. Furthermore, `packages/ui` MUST be purely presentational Component libraries and are strictly PROHIBITED from containing business logic, GraphQL queries, or global state interactions.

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
        │   │   └── user/
        │   │       ├── index.tsx      # 入口仅仅是引入 Table + Schema
        │   │       ├── user.graphql   # 接口定义 (自动生成 hooks)
        │   │       └── user.schema.ts # 页面元素的配置
        │   ├── router/     # 路由配置层
        │   └── constants/
        ├── package.json
        └── vite.config.ts
```

## 3. Technology Stack & Baselines

*All frameworks and libraries MUST adopt a **Track Latest Stable but Pin Versions** strategy to prevent dependency hell.*

- **Dependency Upgrades**: Rely on automated dependency updates (e.g., Renovate or Dependabot) combined with CI testing to safely track the latest stable releases.
- **Framework**: React (Latest Base Pinned)
- **Build Tool**: Vite (Latest Base Pinned)
- **Language**: TypeScript (Latest Base Pinned)
- **Styling & UI**: Ant Design (Latest Stable Pinned) - Note: strictly follow the newest API releases.
- **Routing**: React Router DOM (Latest Base Pinned)
- **Data Layer**: Apollo Client (Latest Base Pinned) + GraphQL

## 4. Error Handling & Resilience
- **Status Codes Over Strings**: Error handling logic (like token expiration inside interceptors) MUST rely on HTTP status codes (e.g., `401`) or standard GraphQL `extensions.code` (e.g., `UNAUTHENTICATED`).
- **No Substring Matching**: Checking `error.message.includes('specific string')` is banned, as it breaks during backend localization or message updates.

## 5. Agentic Workflow Operations
- **Speckit Compliance**: All feature developments, including architecture refactors, MUST follow the `.specify` standard workflow (`/speckit.specify` -> `/speckit.plan` -> `/speckit.tasks` -> `/speckit.implement`).
- **Refactoring Scope**: Agents MUST actively seek out and recommend updates to this constitution when encountering recurring anti-patterns in the codebase.
