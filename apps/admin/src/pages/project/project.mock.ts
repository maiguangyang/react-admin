import type { ProjectRecordType } from './project.schema';

export const mockProjectFixtures: ProjectRecordType[] = [
  {
    id: 'prj-001',
    name: 'Migration to ProTable',
    status: 'ACTIVE',
    createdAt: '2026-03-02',
    budget: 85000,
  },
  {
    id: 'prj-002',
    name: 'Apollo Hook Integration',
    status: 'PENDING',
    createdAt: '2026-03-15',
    budget: 15000,
  }
];
