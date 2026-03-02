import { ExclamationCircleOutlined } from '@ant-design/icons';
import { Button, Table } from 'antd';
import { ModalFunc } from 'antd/es/modal/confirm';
import { ColumnType, TableRowSelection } from 'antd/lib/table/interface';
import _ from 'lodash';
import { FC, Key, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { useNavigate } from 'react-router-dom';
import { useAntdAction } from '~@/hooks/useAntd';
import { useGraphql } from '~@/hooks/useGraphql';
import { ITableActions, ITableState } from '~@/hooks/useTableList';
import { IBaseListResultType } from '~@/types/base_type';
import {
    IDeleteTableRowsType,
    IHelmetWrapperProps,
    IScrollType,
    ITableCallback,
    ITablePaginationConfig,
    ITablePaginationPosition,
    ITableRowItemProps,
    ITDeleteOrRecoveryVariables,
} from '~@/types/table_service_type';

// showTotal ...
function showTotal(total: number): string {
  return `共 ${total} 条`;
}

// confirm 弹框
export function DeleteRowAll<T>(confirm: ModalFunc, { ...agm }: T) {
  confirm({
    icon: <ExclamationCircleOutlined />,
    okText: '确认',
    okType: 'danger',
    cancelText: '取消',
    ...agm,
  });
}

// 删除
function TableRowItemDelete(props: ITableRowItemProps & { model?: string, formTempTable?: any, onDeleteStatusChangeCallback?: any }) {
  const { ids, model = '', formTempTable, onDeleteStatusChangeCallback } = props;
  const { modal, message } = useAntdAction();
  const [mutation, { data }] = useGraphql<boolean, ITDeleteOrRecoveryVariables>(model).Delete();

  useEffect(() => {
    if (data) {
      message.success('删除成功');
      if (onDeleteStatusChangeCallback && _.isFunction(onDeleteStatusChangeCallback)) onDeleteStatusChangeCallback(ids, formTempTable);
    }
  }, [data]);

  const handleDelete = () => {
    DeleteRowAll(modal.confirm, {
      title: '温馨提示',
      content: '确认要删除该数据？?',
      onOk() {
        if (ids.length <= 0) return;
        mutation({ variables: { id: ids } }).catch(() => message.error('删除失败'));
      },
    });
  };

  return (
    <a className="text-desc" onClick={handleDelete}>删除</a>
  );
}

// 恢复
function TableRowItemRecovery(props: ITableRowItemProps & { model?: string, formTempTable?: any, selectedRowKeys?: Key[], onDeleteStatusChangeCallback?: any }) {
  const { ids, model = '', formTempTable, selectedRowKeys = [], onDeleteStatusChangeCallback } = props;
  const { modal, message } = useAntdAction();
  const [mutation, { data }] = useGraphql<boolean, ITDeleteOrRecoveryVariables>(model).Recovery();

  useEffect(() => {
    if (data) {
      message.success('恢复成功');
      if (onDeleteStatusChangeCallback && _.isFunction(onDeleteStatusChangeCallback)) onDeleteStatusChangeCallback(ids, formTempTable);
    }
  }, [data]);

  const handleDelete = () => {
    DeleteRowAll(modal.confirm, {
      title: '温馨提示',
      content: '确认要恢复该数据？',
      onOk() {
        if (ids.length <= 0) return;
        mutation({ variables: { id: ids } }).catch(() => message.error('恢复失败'));
      },
    });
  };

  return (
    <>
      {selectedRowKeys.length <= 0 && <a className="text-desc" onClick={handleDelete}>恢复</a>}
    </>
  );
}

export interface IConfigurableTableProps<TData> extends Omit<IDeleteTableRowsType<TData>, 'type' | 'row'> {
  state?: ITableState<TData>;
  actions?: ITableActions;
  columns?: ColumnType<TData>[];
  dataSource?: TData[];
  loading?: boolean;
  toolbarActions?: (state: ITableState<TData>) => React.ReactNode;
  useDefaultActions?: boolean;
  model?: string; // Used by fallback DeleteTableRowsWrapper logic
  onDeleteStatusChangeCallback?: (ids: string[], formTempTable: IBaseListResultType<TData>) => void;
}

// rows 数据
export function DeleteTableRowsWrapper<TData>(props: IConfigurableTableProps<TData> & { type?: 'list' | 'item', row?: any }) {
  const { type = 'list', row, state, useDefaultActions = true, toolbarActions, model = '', onDeleteStatusChangeCallback } = props;
  const { modal, message } = useAntdAction();
  const navigate = useNavigate();
  
  // Provide fallbacks to empty arrays if state is not passed (for intermediate refactoring steps/backwards compat)
  const selectedRowKeys = state?.selectedRowKeys || [];
  const formTempTableData = state?.data || [];

  const [mutation, { loading, data }] = useGraphql<boolean, ITDeleteOrRecoveryVariables>(model).Delete();

  const ids: string[] = [];
  const hasSelected = selectedRowKeys.length > 0;
  if (!hasSelected && row?.id) ids.push(row.id);

  // 排除已删除状态的id
  selectedRowKeys.forEach((key) => {
    const item = formTempTableData.find((item: any) => item.id === key && item.isDelete === 1) as any;
    if (item) ids.push(item.id);
  });

  useEffect(() => {
    if (data) {
      message.success('删除成功');
      if (onDeleteStatusChangeCallback && _.isFunction(onDeleteStatusChangeCallback)) {
        // Mocking the structure for backwards compatibility if needed
        onDeleteStatusChangeCallback(ids, { data: formTempTableData, total: state?.total || 0, current_page: state?.currentPage || 1, per_page: state?.perPage || 10, total_page: 1 });
      }
    }
  }, [data]);

  // 批量删除方法
  const handleDeleteRowAll = () => {
    DeleteRowAll(modal.confirm, {
      title: '温馨提示',
      content: '确认要删除选中的数据？',
      onOk() {
        mutation({ variables: { id: ids } }).catch(() => message.error('删除失败'));
      },
    });
  };

  if (type !== 'list') {
    return (
      <>
        {row?.isDelete !== 1 
          ? <TableRowItemRecovery ids={ids} model={model} selectedRowKeys={selectedRowKeys} onDeleteStatusChangeCallback={onDeleteStatusChangeCallback} /> 
          : <TableRowItemDelete ids={ids} model={model} onDeleteStatusChangeCallback={onDeleteStatusChangeCallback} />}
      </>
    );
  }

  return (
    <div className="list-head-wapper">
      {useDefaultActions && (
        <>
          <Button type="primary" onClick={() => navigate('add')}>新增</Button>
          <Button className="margin-lr-10" type="primary" danger onClick={handleDeleteRowAll} disabled={!hasSelected} loading={loading}>批量删除</Button>
        </>
      )}
      
      {/* Inject custom toolbar actions if provided */}
      {toolbarActions && state && toolbarActions(state)}

      <span style={{ marginLeft: 8 }}>
        {hasSelected ? `已选 ${selectedRowKeys.length} 条` : ''}
      </span>
    </div>
  );
}

// TableWrapper ...
export function TableWrapper<TData extends {}>(props: IConfigurableTableProps<TData>) {
  const { state, actions, columns = [], dataSource, loading } = props;

  // Fallbacks for props vs. state hook extraction
  const finalDataSource = dataSource || state?.data || [];
  const finalLoading = loading !== undefined ? loading : (state?.loading || false);
  const selectedRowKeys = state?.selectedRowKeys || [];

  // 选择改变
  const onSelectChange = (value: Key[]) => {
    if (actions?.setSelectedRowKeys) {
      actions.setSelectedRowKeys(value);
    }
  };

  const rowSelection = {
    selectedRowKeys,
    onChange: onSelectChange,
  };

  // 页数改变
  const onChange = (page: number, pageSize: number) => {
    if (actions?.setPage) {
      actions.setPage(page, pageSize);
    }
  };

  const { ...other } = TableConfig<TData>(rowSelection, columns, { 
    data: finalDataSource, 
    total: state?.total || 0,
    current_page: state?.currentPage || 1,
    per_page: state?.perPage || 10,
    total_page: 0
  }, { onChange });

  return (
    <div className="table-wrapper-container">
      <DeleteTableRowsWrapper type="list" {...props} />
      <Table className='table-layer' rowKey="id" loading={finalLoading} {...other} />
    </div>
  );
}

// TableConfig ...
export function TableConfig<TData>(rowSelection: TableRowSelection<any>, columns: ColumnType<any>[], baseData: IBaseListResultType<TData>, callback: ITableCallback) {
  const dataSource: readonly TData[] = baseData.data;
  const position: ITablePaginationPosition[] = ['bottomCenter'];
  const scroll: IScrollType = { scrollToFirstRowOnChange: true, y: 550 };

  const pagination: ITablePaginationConfig = {
    position,
    showTotal,
    pageSizeOptions: [10, 20, 50, 100],
    showSizeChanger: true,
    showQuickJumper: true,
    total: baseData.total,
    current: baseData.current_page,
    pageSize: baseData.per_page,
    onChange: callback.onChange,
  };

  return {
    rowSelection,
    columns,
    dataSource,
    scroll,
    pagination,
  };
}

// HelmetWrapper ...
export const HelmetWrapper: FC<IHelmetWrapperProps> = ({ title, children }) => {
  return (
    <>
      <Helmet><title>{title}</title></Helmet>
      {children}
    </>
  );
};
