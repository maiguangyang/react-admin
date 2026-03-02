import { Space, Tooltip } from 'antd';
import { ColumnType } from 'antd/lib/table/interface';
import { FC, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Project } from '~@/__generated__/graphql';
import { useGraphql } from '~@/hooks/useGraphql';
import { useTableList } from '~@/hooks/useTableList';
import { DeleteTableRowsWrapper, HelmetWrapper, TableWrapper } from '~@/services/table_service';
import { IRowData } from '~@/types/table_service_type';
import { Filter } from '~@/utils/filter';
import { FilterWrapper } from './filter';
import { useAction } from './hooks';

const ProjectPage: FC = () => {
  const { title, model } = useAction();

  // 获取列表数据
  const columns: ColumnType<IRowData<Project>>[] = [
    {
      title: '项目名称',
      dataIndex: 'name',
      align: 'center',
    },
    {
      title: '项目描述',
      dataIndex: 'desc',
      align: 'center',
      ellipsis: {
        showTitle: false,
      },
      render: (data: string) => (
        <Tooltip placement="top" title={data}>
          {data}
        </Tooltip>
      ),
    },
    {
      title: '删除状态',
      align: 'center',
      width: 200,
      render: (_: string, row: Project) => {
        return row?.isDelete !== 1 ? '已删除' : '正常';
      },
    },
    {
      title: '录入时间',
      dataIndex: 'createdAt',
      align: 'center',
      width: 200,
      render: (data: string) => Filter('formatDate', data),
    },
  ];

  const { state: tableState, setState: setTableState, actions: tableActions } = useTableList<Project>();
  
  const variables = { 
    filter: tableState.filters as any, 
    sort: tableState.sort, 
    current_page: tableState.currentPage, 
    per_page: tableState.perPage 
  };
  const fields = 'id \n name \n desc \n isDelete \n createdAt';

  const [getList, { loading, data }] = useGraphql<any, any>(model, fields, variables).List();

  useEffect(() => {
    getList();
  }, [tableState.currentPage, tableState.perPage, tableState.filters, tableState.sort]);

  useEffect(() => {
    if (data) {
      setTableState(prev => ({ ...prev, data: data.data || [], total: data.total || 0, loading: false }));
    }
  }, [data]);

  useEffect(() => {
    setTableState(prev => ({ ...prev, loading }));
  }, [loading]);

  const viewColumns: ColumnType<IRowData<Project>>[] = [
    ...columns,
    {
      title: '操作',
      dataIndex: 'action',
      align: 'center',
      width: 200,
      render: (_: string, row: IRowData<Project>) => {
        return (
          <Space size="middle">
            <Link to={row.id}>查看</Link>
            <Link to={`${row.id}/edit`} className="primary">修改</Link>
            <DeleteTableRowsWrapper<Project> type='item' row={row} state={tableState} onDeleteStatusChangeCallback={() => getList()} />
          </Space>
        );
      },
    },
  ];

  return (
    <HelmetWrapper title={title}>
      <FilterWrapper onSearch={tableActions.onSearch} />
      <DeleteTableRowsWrapper<Project> type='list' state={tableState} model={model} onDeleteStatusChangeCallback={() => getList()} />
      <TableWrapper<Project> 
        useDefaultActions={false}
        state={tableState} 
        actions={tableActions} 
        columns={viewColumns as any} 
        model={model}
        onDeleteStatusChangeCallback={() => getList()} 
      />
    </HelmetWrapper>
  );
};

export default ProjectPage;
