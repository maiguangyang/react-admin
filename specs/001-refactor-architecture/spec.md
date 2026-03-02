# Feature Specification: Refactor Architecture around Codebase Analysis

**Feature Branch**: `001-refactor-architecture`  
**Created**: 2026-03-02  
**Status**: Draft  
**Input**: User description: "深入阅读分析报告并修复里面的架构问题..."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Type-Safe Data Fetching (Priority: P1)

Developers must be able to fetch data using strictly typed GraphQL queries and mutations, rather than relying on dynamic string concatenation.

**Why this priority**: Type safety prevents runtime errors and enables earlier detection of schema changes or typos, which is fundamental to system stability.

**Independent Test**: Can be independently verified by checking if the project compiles successfully via `tsc -b` and confirming that GraphQL API calls still fetch the correct data without UI regression.

**Acceptance Scenarios**:

1. **Given** a new or existing GraphQL query, **When** a developer runs `npm run compile` (graphql-codegen), **Then** TypeScript types and custom hooks are generated for that specific query.
2. **Given** page-level data fetching, **When** the page loads, **Then** data is requested using the generated static query hook instead of the old dynamic `useGraphql` string builder.

---

### User Story 2 - Decoupled UI and Data Queries (Priority: P1)

Developers must explicitly define the data fields needed for a component using GraphQL Fragments or Queries, instead of the system automatically inferring fields from the Antd Table `columns.dataIndex`.

**Why this priority**: Tight coupling prevents developers from fetching hidden fields necessary for business logic (e.g., status IDs, author IDs) and breaks when dealing with nested object paths.

**Independent Test**: Can be tested by adding a hidden data field to a query and ensuring it is available in the component's data model without needing to be defined in the Table columns.

**Acceptance Scenarios**:

1. **Given** a data table, **When** developers need a field for logic but not display, **Then** they can add it to the static GraphQL query without altering the table column definitions.
2. **Given** nested data (e.g., `author.name`), **When** fetching the list, **Then** the query safely retrieves the nested structure without relying on brittle string parsing of `dataIndex`.

---

### User Story 3 - Localized Table State Management (Priority: P2)

Table state (pagination, filters, selected rows) must be managed locally within the specific page component rather than stored in a global singleton.

**Why this priority**: Global state for page-specific UI causes data pollution across different routes and components, especially when tabs or route caching are involved.

**Independent Test**: Open two different list pages; navigating pagination on the first page should have absolutely no effect on the pagination state of the second page.

**Acceptance Scenarios**:

1. **Given** a user interacts with a table on Page A, **When** they navigate to Page B's table, **Then** Page B's table loads with its default, clean state independently of Page A.
2. **Given** a developer integrates `useTableList`, **When** the hook is called, **Then** it utilizes React's built-in local state (`useState`/`useReducer`) instead of `hox`'s `createStore`.

---

### User Story 4 - Standardized Error Handling (Priority: P2)

The system must handle API errors using explicit error codes or structural properties (like GraphQL `extensions.code`), rather than relying on brittle string matching of error messages.

**Why this priority**: String matching breaks easily if backend systems update error text or support multiple languages.

**Independent Test**: Simulate a token expiration error response from the backend; the system should cleanly intercept it and redirect the user to the login page.

**Acceptance Scenarios**:

1. **Given** an expired authentication token, **When** the server responds with a 401 status or `UNAUTHENTICATED` GraphQL code, **Then** the application clears user sessions and redirects to `/welcome/login`.
2. **Given** a duplicate record error, **When** the server returns the specific error code, **Then** a localized error message is displayed regardless of the backend's raw error text.

---

### User Story 5 - Flexible Table Service Component (Priority: P3)

The generic table wrapper must not force "Add" and "Bulk Delete" behaviors on every implementation, allowing developers to inject custom action buttons.

**Why this priority**: Over-encapsulation forces workarounds, making the component unscalable for varied business requirements.

**Independent Test**: Developers can create a read-only table without any "Add" or "Delete" buttons appearing, simply by omitting action configurations.

**Acceptance Scenarios**:

1. **Given** the `DeleteTableRowsWrapper` or `TableWrapper`, **When** a view only requires viewing data, **Then** developers can easily configure the table to hide default CRUD buttons or replace them with custom UI actions through `children` or render props.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST replace dynamically concatenated GraphQL queries with static queries processed by `graphql-codegen`.
- **FR-002**: System MUST retrieve data fields based on explicit GraphQL definitions, completely removing dependencies on Antd `columns.dataIndex` mapping.
- **FR-003**: System MUST constrain table state (pagination, selected rows, filters) to the React component lifecycle using local state hooks.
- **FR-004**: System MUST intercept GraphQL and HTTP errors via `apollo_client` using error codes or HTTP status codes instead of `message.includes()`.
- **FR-005**: System MUST redirect unauthenticated users to the `/welcome/login` route.
- **FR-006**: System MUST expose render props or children slots in table wrappers to allow custom injection of action area components.

### Key Entities

- **Table State**: Represents the local UI config including `currentPage`, `pageSize`, `filters`, and `selectedRowKeys`.
- **GraphQL Operation**: Represents statically typed Queries, Mutations, and Fragments generated by Codegen and used by Hooks.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of existing GraphQL data fetching functions are migrated away from dynamic string building (`useGraphql.tsx`'s string templates are removed or deprecated).
- **SC-002**: 100% of table states are isolated per page component (verified by eliminating `hox` usage for table filters/pagination).
- **SC-003**: Compilation `tsc -b` completes with zero strict type errors for the updated modules.
- **SC-004**: Components utilizing `table_service.tsx` can successfully render with or without "Add" buttons, providing maximum flexibility.
