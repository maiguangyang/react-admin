# Research: GraphQL Codegen & State Management Refactoring

## 1. GraphQL Codegen Strategy

**Decision**: Adopt `@graphql-codegen/client-preset` as recommended by Apollo and GraphQL communities for modern React/Vite development.

**Rationale**: 
The project `package.json` already includes `@graphql-codegen/client-preset` and `@graphql-codegen/cli`. Using this allows developers to write standard `gql` template literal tags that the compiler automatically processes into fully typed hooks (e.g., `useQuery`, `useMutation`) without writing separate `.graphql` files, offering the smoothest migration path from the current dynamic string setup.

**Alternatives considered**: 
- **Generating separate `.graphql` files**: Slower context switching for developers.
- **Continuing with dynamic strings**: Fails the constitution check and provides zero type safety.

## 2. Table State Management (Moving away from global Hox)

**Decision**: Re-implement `useTableListStore` as a standard custom hook (`useTableList`) that returns `[tableState, tableActions]`, utilizing standard React `useState` and `useReducer`.

**Rationale**:
The current implementation `export const [useTableListStore, TableListStoreProvider] = createStore(...)` using `hox` forces the table query parameters (page, filters) to live outside the component tree. Transforming this to a local hook means multiple tables can safely coexist on the same screen (e.g., in tabs) or survive route caching without overwriting each other's search terms.

**Alternatives considered**:
- **Zustand with unique store ids**: Overkill for transient UI state.
- **React Context**: Only necessary if the table state needs to be deeply drilled down to many nested non-prop-drilled children. Given the current `TableWrapper`, a simple hook is sufficient.

## 3. Error code handling in ApolloLink

**Decision**: Intercept standard HTTP status headers and GraphQL `extensions.code` inside `apollo_service.ts`'s `ErrorLink`.

**Rationale**:
String matching (`message.includes('expired')`) is highly unstable. If the backend uses `UNAUTHENTICATED` for extensions code, we will trigger the LocalStorage clearing and navigation routing. 

**Alternatives considered**:
- **Handling errors per component**: Results in massive duplicate code. Centralized `ErrorLink` is the correct Apollo pattern.
