/*
 * @Author: Marlon.M
 * @Email: maiguangyang@163.com
 * @Date: 2026-03-02 14:25:33
 */
import type { Rule } from 'antd/es/form';
import type { ReactNode } from 'react';

/**
 * Advanced Schema defining how a single data field maps to UI representations
 * across Tables, Data Forms, and Search Filters.
 */
export interface ProSchema<RecordType = any> {
  /**
   * Defines the strictly-typed object property key.
   * Leverages `keyof RecordType` to absolutely forbid typos.
   */
  dataIndex: keyof RecordType;

  /**
   * The human-readable column/field title.
   */
  title: string;

  /**
   * Data type hinting for the default renderer.
   */
  valueType?: 'text' | 'number' | 'date' | 'dateTime' | 'money' | 'select';

  /**
   * Enums for 'select' valueType rendering and filtering.
   */
  valueEnum?: Record<string, { text: string; status?: string }>;

  /**
   * Escape Hatch for Table Cells: Custom render function bypassing default text rendering.
   */
  render?: (text: any, record: RecordType, index: number) => ReactNode;

  /**
   * Visibility controls
   */
  hideInTable?: boolean;
  hideInSearch?: boolean;
  hideInForm?: boolean;
  
  /**
   * Form validations
   */
  formRules?: Rule[];
}
