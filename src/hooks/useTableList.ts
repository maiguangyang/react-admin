import { Key, useState } from 'react';
import { ISortInputType } from '~@/types/table_service_type';

export interface ITableState<TData> {
  currentPage: number;
  perPage: number;
  total: number;
  data: TData[];
  loading: boolean;
  selectedRowKeys: Key[];
  filters: Record<string, any>;
  sort: ISortInputType[];
  search: string | null;
}

export interface ITableActions {
  setPage: (page: number, perPage: number) => void;
  setFilters: (filters: Record<string, any>) => void;
  setSelectedRowKeys: (keys: Key[]) => void;
  onSearch: (value: any, key: string) => void;
}

export const defaultSortInput: ISortInputType[] = [{ weight: 'ASC' }];

export function useTableList<TData = any>(initialState?: Partial<ITableState<TData>>) {
  const [state, setState] = useState<ITableState<TData>>({
    currentPage: 1,
    perPage: 10,
    total: 0,
    data: [],
    loading: false,
    selectedRowKeys: [],
    filters: {},
    sort: defaultSortInput,
    search: null,
    ...initialState,
  });

  const actions: ITableActions = {
    setPage: (page: number, perPage: number) => {
      setState((prev) => ({ ...prev, currentPage: page, perPage }));
    },
    setFilters: (filters: Record<string, any>) => {
      setState((prev) => ({
        ...prev,
        filters: { ...prev.filters, ...filters },
        currentPage: 1, // Reset to first page on new filters
        selectedRowKeys: [], // Clear selection on filter change
      }));
    },
    setSelectedRowKeys: (keys: Key[]) => {
      setState((prev) => ({ ...prev, selectedRowKeys: keys }));
    },
    onSearch: (value: any, key: string) => {
      actions.setFilters({ [key]: value });
    },
  };

  return { state, setState, actions };
}
