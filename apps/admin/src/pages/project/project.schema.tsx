import React from 'react';
import { Tag } from 'antd';
import type { ProSchema } from '@packages/core/types/schema';

export type ProjectRecordType = {
  id: string;
  name: string;
  status: 'ACTIVE' | 'PENDING' | 'CLOSED';
  createdAt: string;
  budget: number;
};

export const projectSchema: ProSchema<ProjectRecordType>[] = [
  { 
    dataIndex: 'name', 
    title: 'Project Name', 
    valueType: 'text',
    formRules: [{ required: true, message: 'Project name is required' }]
  },
  { 
    dataIndex: 'status', 
    title: 'Lifecycle Status', 
    valueEnum: {
      'ACTIVE': { text: 'Active', status: 'Success' },
      'PENDING': { text: 'Pending', status: 'Warning' },
      'CLOSED': { text: 'Closed', status: 'Default' },
    },
    // Escape Hatch Demonstration:
    render: (_, record) => (
      <Tag color="cyan">
        [SYS] {record.status}
      </Tag>
    )
  },
  { 
    dataIndex: 'budget', 
    title: 'Allocated Budget', 
    valueType: 'money',
    hideInSearch: true,
  },
  { 
    dataIndex: 'createdAt', 
    title: 'Created Date', 
    valueType: 'date',
    hideInForm: true,
  },
];
