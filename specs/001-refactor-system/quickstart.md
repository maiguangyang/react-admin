# Quickstart: Building a Module in the New Architecture

This guide explains how to spin up a new admin module using the strictly-typed Schema-Driven UI framework, adhering to all Constitution 2.0.0 rules (Colocation, No Inline Styles, Strict Boundaries).

## Step 1: Initialize the Colocated Directory

Since `apps/` CANNOT be imported by `packages/`, all feature work happens strictly inside `apps/admin/src/pages/`.

```bash
mkdir -p apps/admin/src/pages/asset
touch apps/admin/src/pages/asset/index.tsx
touch apps/admin/src/pages/asset/asset.schema.ts
touch apps/admin/src/pages/asset/asset.graphql
touch apps/admin/src/pages/asset/asset.mock.ts
touch apps/admin/src/pages/asset/index.module.css
```

## Step 2: Define the GraphQL Contract

*Rule: No dynamic string queries.*

```graphql
# asset.graphql
query GetAssetList($page: Int, $pageSize: Int) {
  assets(page: $page, pageSize: $pageSize) {
    total
    items {
      id
      assetName
      status
      purchaseDate
    }
  }
}
```
Run `yarn graphql-codegen` to bind this contract to TypeScript.

## Step 3: Define the Strictly-Typed Schema

*Rule: Provide an Escape Hatch for non-standard cells.*

```typescript
// asset.schema.ts
import { ProSchema } from '@packages/core/types/schema';
import { Tag } from 'antd';

export type AssetRecordType = {
  id: string;
  assetName: string;
  status: 'MAINTENANCE' | 'ONLINE' | 'OFFLINE';
  purchaseDate: string;
};

export const assetSchema: ProSchema<AssetRecordType>[] = [
  { dataIndex: 'assetName', title: 'Asset Name', valueType: 'text' },
  { 
    dataIndex: 'status', 
    title: 'Status', 
    valueEnum: {
      'ONLINE': { text: 'Online', status: 'Success' },
      'OFFLINE': { text: 'Offline', status: 'Error' },
    },
    // The Escape Hatch Rule in action:
    render: (_, record) => <Tag color="blue">{record.status} (Verified)</Tag>
  },
  { dataIndex: 'purchaseDate', title: 'Date', valueType: 'date', hideInSearch: true },
];
```

## Step 4: Assemble the Component

*Rule: Use CSS Modules; ban inline styles.*

```css
/* index.module.css */
.assetPageWrapper {
  padding: 24px;
  background-color: var(--theme-bg);
}
```

```tsx
// index.tsx
import React from 'react';
import { ProTable } from '@packages/ui/components';
import { useTableEngine } from '@packages/core/hooks';
import { useGetAssetListQuery } from '~@/__generated__/gql';
import { assetSchema } from './asset.schema';
import { mockAssetFixtures } from './asset.mock';
import styles from './index.module.css';

export const AssetPage = () => {
  // 1. Local State Engine (replaces Hox)
  const engine = useTableEngine();
  
  // 2. Strongly Typed Apollo Hook
  const queryFn = useGetAssetListQuery({ variables: { ...engine.pagination } });

  return (
    <div className={styles.assetPageWrapper}>
      <ProTable 
        schema={assetSchema} 
        request={queryFn}
        // Easy fixture injection for isolated Storybook/Jest viewing
        mockData={process.env.NODE_ENV === 'test' ? mockAssetFixtures : undefined} 
      />
    </div>
  );
};

export default AssetPage;
```
