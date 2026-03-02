# Quickstart: Writing GraphQL Queries using Codegen

With the architecture refactoring (001-refactor-architecture), we are fully transitioning from dynamic string templates (`useGraphql.tsx`) to strictly typed, compiled GraphQL operations (`@graphql-codegen/client-preset`).

This quickstart guides you on how to fetch data using the new structure.

## 1. Stop using `useGraphql`

The old `useGraphql` hook inferred your GraphQL queries based on strings and table arrays. **Do not use this for new features.**

```typescript
// ❌ OLD BAD WAY:
const [mutation, { data }] = useGraphql<boolean, ITDeleteOrRecoveryVariables>('Project').Delete();
```

## 2. Define your Query using `gql` tags

Write your raw GraphQL queries directly in the components where they are used, or in a nearby `queries.ts` file if shared. Use the `graphql()` function (exported from your generated code folder) to get type inference.

```typescript
// ✅ NEW GOOD WAY (in your page component):
import { graphql } from '~@/__generated__/gql';
import { useQuery } from '@apollo/client';

const GET_PROJECTS = graphql(`
  query GetProjects($current_page: Int, $per_page: Int) {
    projects(current_page: $current_page, per_page: $per_page) {
      total
      data {
        id
        name
        status
        # Explicitly declare ALL fields you need right here!
        author {
          id
          name
        }
      }
    }
  }
`);

export const ProjectList = () => {
  const { data, loading } = useQuery(GET_PROJECTS, {
    variables: { current_page: 1, per_page: 10 }
  });

  // data is now fully typed! data.projects.data[0].author.name
}
```

## 3. Generate the TypeScript Definitions

Whenever you add or change a `graphql(\`...\`)` tag, you **must compile the project**.

1. Run the codegen script:
   ```bash
   npm run compile
   ```
2. The compiler reads your queries and generates TypeScript types into `~@/__generated__/`.
3. Your `useQuery` and `useMutation` hooks will magically understand the exact shape of your return data and expected variables.

## 4. Using the New `useTableList`

The new `useTableList` hook no longer relies on the `hox` globally shared store. It manages its own state locally, making it safe for cached routing and tabbed layouts.

```tsx
import { useTableList } from '~@/hooks/useTableList';

export const MyTablePage = () => {
  // 1. Initialize local table hook
  const { 
    state: { currentPage, perPage, filters, selectedRowKeys }, 
    actions 
  } = useTableList();

  // 2. Pass those local state vars into your typed Apollo query
  const { data, loading } = useQuery(GET_MY_RECORDS, {
    variables: { 
      current_page: currentPage, 
      per_page: perPage,
      filter: filters
    }
  });

  // 3. Render table (Actions are now optional/customizable!)
  return (
    <TableWrapper 
      dataSource={data?.records?.data || []}
      loading={loading}
      columns={myColumns}
      state={state}
      actions={actions}
      // Provide custom header actions without being forced to use 'Add'
      toolbarActions={(state) => (
        <Button onClick={() => console.log('Custom Action')}>
          Export CSV
        </Button>
      )}
    />
  )
}
```
