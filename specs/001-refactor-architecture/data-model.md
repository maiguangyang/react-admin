# Data Model & State Transitions: Refactor Architecture

## 1. Local Table State API (`useTableList`)

The core of the refactoring revolves around replacing `hox` globally-stored table states with localized component hooks.

### Entity: `ITableState<TData>`

```typescript
interface ITableState<TData> {
  // Pagination
  currentPage: number;
  perPage: number;
  total: number;
  
  // Data
  data: TData[];
  loading: boolean;
  
  // Interaction
  selectedRowKeys: React.Key[];
  
  // Filtering & Sorting
  filters: Record<string, any>;
  sort: ISortInputType[];
  
  // Search Text
  search: string | null;
}
```

### State Transitions

- `setPage(page, pageSize)`: Updates `currentPage` and `perPage`, triggers data refetch.
- `setFilters(filters)`: Merges new filters, resets `currentPage` to 1, triggers data refetch.
- `setSelectedRowKeys(keys)`: Updates internal selection state for bulk actions.
- `onSearch(text, field)`: Updates specific filter field, resets to page 1, fetches.
- `onDeleteSuccess(ids)`: Optimistically removes `ids` from `data` or triggers complete refetch based on pagination needs.

## 2. Configurable Table Layout (`IConfigurableTableProps`)

To decouple the hardcoded Action buttons (Add, Bulk Delete) from `table_service.tsx`, we introduce flexible render props.

```typescript
interface IConfigurableTableProps<TData> {
  // ... existing props ...
  
  /** 
   * Custom actions to render in the header tool bar.
   * Replaces the hardcoded Add/Bulk Delete buttons.
   */
  toolbarActions?: (state: ITableState<TData>) => React.ReactNode;
  
  /**
   * If true, keeps the default Add and Bulk Delete buttons 
   * (for backwards compatibility during migration).
   */
  useDefaultActions?: boolean;
}
```
