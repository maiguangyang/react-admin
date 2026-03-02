# Data Model & Contracts: Schema-Driven UI

## 1. Core Interfaces: `ProSchema<RecordType>`

The foundation of the Schema-Driven UI is the `ProSchema` interface block.

```typescript
// packages/core/types/schema.ts
import { ReactNode } from 'react';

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
   * Data type hinting for the default renderer (e.g., 'text', 'date', 'money', 'select').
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
  formRules?: any[]; // Replaced by actual Antd Rule[] in implementation
}
```

## 2. Mock Data Fixtures

To support the Colocation strategy (Section 2.4/2.7), feature modules must ship localized `*.mock.ts` fixtures simulating the GraphQL API responses for independent component testing.

```typescript
// apps/admin/src/pages/project/project.mock.ts
import type { ProjectRecordType } from './project.schema';

export const mockProjectList: ProjectRecordType[] = [
  {
    id: 'prj-1001',
    name: 'Apollo Refactoring',
    status: 'ACTIVE',
    createdAt: '2026-03-01T10:00:00Z',
    budget: 50000,
  },
  {
    id: 'prj-1002',
    name: 'Legacy Cleanup',
    status: 'COMPLETED',
    createdAt: '2026-02-15T09:30:00Z',
    budget: 15000,
  }
];
```

## 3. Strict Layer Contracts

- **State Interface**: `useTableEngine` MUST return a strongly-typed `TableState<RecordType>` and `TableActions<RecordType>`.
- **UI Interface**: `ProTable` MUST accept `schema: ProSchema<RecordType>[]`, `request: ApolloQueryHook`, and `mockData?: RecordType[]` for isolated fixture testing.
