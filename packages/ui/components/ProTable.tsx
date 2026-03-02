import type { ProSchema } from '@packages/core/types/schema';
import { Table, Tag } from 'antd';
import styles from './ProTable.module.css';

interface ProTableProps<RecordType> {
  schema: ProSchema<RecordType>[];
  request?: any; // Typed via Apollo Query Hook dynamically in consuming app
  mockData?: RecordType[]; // For component-driven colocation tests
  loading?: boolean;
}

export function ProTable<RecordType extends { id?: string | number; key?: string | number }>({
  schema,
  request,
  mockData,
  loading: propLoading
}: ProTableProps<RecordType>) {
  const dataSource = mockData || request?.data?.items || request?.data?.assets?.items || [];
  const isLoading = propLoading || request?.loading || false;

  const columns = schema
    .filter(item => !item.hideInTable)
    .map(item => ({
      title: item.title,
      dataIndex: item.dataIndex as string,
      key: item.dataIndex as string,
      render: (text: any, record: RecordType, index: number) => {
        if (item.render) {
          // Escape Hatch triggered
          return item.render(text, record, index);
        }
        if (item.valueEnum && item.valueEnum[text]) {
          const enumDef = item.valueEnum[text];
          return <Tag color={enumDef.status === 'Error' ? 'red' : 'blue'}>{enumDef.text}</Tag>;
        }
        return text;
      }
    }));

  return (
    <div className={styles.tableWrapper}>
      <Table 
        dataSource={dataSource} 
        columns={columns} 
        loading={isLoading}
        rowKey={record => (record.id as any) || (record.key as any) || Math.random().toString()}
        pagination={request?.variables?.pagination ? {
          current: request.variables.pagination.current,
          pageSize: request.variables.pagination.pageSize,
          total: request?.data?.total || 0,
        } : false}
      />
    </div>
  );
}
