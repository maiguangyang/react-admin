/*
 * @Author: Marlon.M
 * @Email: maiguangyang@163.com
 * @Date: 2026-03-02 14:27:05
 */
import { act, renderHook } from '@testing-library/react';
import { useTableEngine } from '../useTableEngine';

describe('useTableEngine', () => {
  it('should initialize with default pagination', () => {
    const { result } = renderHook(() => useTableEngine(20));
    expect(result.current.state.pagination.current).toBe(1);
    expect(result.current.state.pagination.pageSize).toBe(20);
  });

  it('should update pagination', () => {
    const { result } = renderHook(() => useTableEngine());
    act(() => {
      result.current.actions.setPagination({ current: 2 });
    });
    expect(result.current.state.pagination.current).toBe(2);
    expect(result.current.state.pagination.pageSize).toBe(10); // Check default retained
  });

  it('should reset state completely', () => {
    const { result } = renderHook(() => useTableEngine());
    act(() => {
      result.current.actions.setPagination({ current: 5, pageSize: 50 });
      result.current.actions.setFilters({ status: 'ACTIVE' });
    });
    expect(result.current.state.pagination.current).toBe(5);
    
    act(() => {
      result.current.actions.reset();
    });
    
    expect(result.current.state.pagination.current).toBe(1);
    expect(result.current.state.filters).toEqual({});
  });
});
