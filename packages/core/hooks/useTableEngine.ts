import { useCallback, useState } from 'react';

export interface TablePagination {
  current: number;
  pageSize: number;
  total?: number;
}

export type TableFilters = Record<string, any>;
export type TableSorter = { field?: string; order?: 'ascend' | 'descend' };

export interface TableState {
  pagination: TablePagination;
  filters: TableFilters;
  sorter: TableSorter;
}

export interface TableActions {
  setPagination: (pagination: Partial<TablePagination>) => void;
  setFilters: (filters: TableFilters) => void;
  setSorter: (sorter: TableSorter) => void;
  reset: () => void;
}

export function useTableEngine(defaultPageSize = 10) {
  const [pagination, setPaginationState] = useState<TablePagination>({ current: 1, pageSize: defaultPageSize });
  const [filters, setFilters] = useState<TableFilters>({});
  const [sorter, setSorter] = useState<TableSorter>({});

  const setPagination = useCallback((p: Partial<TablePagination>) => {
    setPaginationState(prev => ({ ...prev, ...p }));
  }, []);

  const reset = useCallback(() => {
    setPaginationState({ current: 1, pageSize: defaultPageSize });
    setFilters({});
    setSorter({});
  }, [defaultPageSize]);

  return {
    state: { pagination, filters, sorter },
    actions: { setPagination, setFilters, setSorter, reset }
  };
}
