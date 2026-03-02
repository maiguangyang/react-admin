import {
  CiOutlined,
  CloudDownloadOutlined,
  CloudSyncOutlined,
  EllipsisOutlined,
  ExclamationCircleFilled,
} from "@ant-design/icons";
import {
  Button,
  Card,
  Col,
  Dropdown,
  Empty,
  MenuProps,
  Progress,
  Row,
  Spin,
  Tooltip,
} from "antd";
import _ from "lodash";
import { FC, useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { useMutation, useQuery } from "@apollo/client/react";
import Meta from "antd/es/card/Meta";
import ChatImComponent from "~@/components/ChatIm";
import { useAntdAction } from "~@/hooks/useAntd";
import { useTableList } from "~@/hooks/useTableList";
import { GET_PROJECTS, TRIGGER_GPT_BUILD } from "./queries";
import { IProject } from "./types";

import "./styles.less";

const ProjectPage: FC = () => {
  const navigate = useNavigate();
  const [tableData, setTableData] = useState<any>(null);
  
  const { state: tableState } = useTableList<any>();
  const { notification, modal, message, destroy } = useAntdAction();

  const [triggerDeployMutation] = useMutation(TRIGGER_GPT_BUILD);

  const { data, loading, refetch } = useQuery<{ projects: any }>(GET_PROJECTS, {
    variables: {
      current_page: tableState.currentPage,
      per_page: tableState.perPage,
      sort: tableState.sort,
      filter: tableState.filters as any,
    },
    fetchPolicy: 'network-only',
  });

  useEffect(() => {
    if (data?.projects) setTableData(data.projects);
  }, [data]);

  const handleRowTimes = useCallback(
    function recursiveHandle(id: string) {
      setTableData((oldValue: any) => {
        if (!oldValue) return oldValue;
        const cloneData = _.cloneDeep(oldValue);
        cloneData?.data?.forEach((item: any) => {
          if (item.id === id) {
            if (item.percent === undefined) item.percent = 0;
            const percent = item.percent < 50 ? 4 : 1;

            if (item.percent < 100) {
              item.percent += percent;
              setTimeout(() => recursiveHandle(id), 250);
            }
          }
        });

        return cloneData;
      });
    },
    []
  );

  const handleTableDataRowUpdate = useCallback((value: boolean, id: string) => {
    setTableData((oldValue: any) => {
      const cloneData = _.cloneDeep(oldValue);
      cloneData?.data?.forEach((item: any) => {
        if (item.id === id) {
          item.isBuild = value;
          if (!value) item.percent = 100;
        }
      });
      if (value) setTimeout(() => handleRowTimes(id), 250);
      return cloneData;
    });
  }, [handleRowTimes]);

  const downLoadConfirm = (
    event: React.MouseEvent<HTMLSpanElement, MouseEvent>,
    row: IProject
  ) => {
    event.stopPropagation();
    modal.confirm({
      title: "温馨提示",
      icon: <ExclamationCircleFilled />,
      content: "是否要对该项目进行同步操作？",
      async onOk() {
        destroy.destroyAll();
        notification.success({
          message: "温馨提示",
          description: "后台执行中，请留意同步进度",
        });
        handleTableDataRowUpdate(true, row.id);
        await triggerDeployMutation({ variables: { id: row.id } })
          .then(() => {
            message.success("同步任务完成");
          })
          .catch(() => {
            message.error("同步任务出错");
          })
          .finally(() => {
            handleTableDataRowUpdate(false, row.id);
          });
      },
    });
  };

  const handleOnCi = (
    event: React.MouseEvent<HTMLSpanElement, MouseEvent>,
    row: IProject
  ) => {
    event.stopPropagation();
    console.log("row", row);
    message.success("这是ci操作：在线编译打包");
  };

  const handleButtonClick = (
    event:
      | React.MouseEvent<HTMLAnchorElement, MouseEvent>
      | React.MouseEvent<HTMLButtonElement, MouseEvent>
  ) => {
    event.stopPropagation();
  };

  const items: MenuProps["items"] = [
    {
      key: "1",
      label: (
        <Button type="link" onClick={handleButtonClick}>
          管理后台
        </Button>
      ),
    },
    {
      key: "2",
      label: (
        <Button type="link" onClick={handleButtonClick}>
          服务端Api
        </Button>
      ),
    },
    {
      key: "3",
      label: (
        <Button type="link" onClick={handleButtonClick}>
          删除项目
        </Button>
      ),
    },
  ];

  return (
    <>
      {/* Optional: we could include a Toolbar here with Button onClick={() => navigate('add')} */}
      <div className="list-head-wapper" style={{ marginBottom: 16 }}>
        <Button type="primary" onClick={() => navigate('add')}>新增项目</Button>
      </div>

      {!tableData || tableData?.data?.length <= 0 ? (
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
      ) : (
        <Spin spinning={loading}>
          <Row gutter={[16, 24]}>
            {tableData?.data?.map((item: any) => {
              return (
                <Col
                  key={item.id}
                  className="gutter-row"
                  span={6}
                  xxl={4}
                  xl={6}
                  lg={8}
                  md={12}
                  sm={24}
                  xs={24}
                >
                  {!item.isBuild ? null : (
                    <div className="progress-layer">
                      <Spin />
                    </div>
                  )}

                  <Card
                    style={{ padding: "1px" }}
                    hoverable
                    cover={
                      <img
                        alt="example"
                        src="https://gw.alipayobjects.com/zos/rmsportal/JiqGstEfoWAOHiTxclqi.png"
                      />
                    }
                    actions={[
                      <Tooltip key="cloudSync" title="同步更改内容">
                        <CloudSyncOutlined
                          style={{ fontSize: "20px" }}
                          onClick={(e) => downLoadConfirm(e, item)}
                        />
                      </Tooltip>,
                      <Tooltip key="ci" title="在线编译打包">
                        <CiOutlined
                          style={{ fontSize: "20px" }}
                          onClick={(e) => handleOnCi(e, item)}
                        />
                      </Tooltip>,
                      <Tooltip key="download" title="下载编译文件">
                        <CloudDownloadOutlined
                          style={{ fontSize: "20px" }}
                          onClick={(e) => handleOnCi(e, item)}
                        />
                      </Tooltip>,
                      <Tooltip key="ellipsis" title="在线预览">
                        <Dropdown menu={{ items }} placement="bottomRight" arrow>
                          <EllipsisOutlined
                            style={{ fontSize: "20px" }}
                            onClick={(e) => handleOnCi(e, item)}
                          />
                        </Dropdown>
                      </Tooltip>,
                    ]}
                    onClick={() => navigate(item.id)}
                  >
                    <Meta
                      className="meta-layer"
                      title={item.name}
                      description={item.desc}
                    />
                  </Card>
                  {!item.isBuild ? null : (
                    <div className="ant-progress-layer">
                      <Progress
                        showInfo={false}
                        strokeColor="#52c41a"
                        percent={item.percent ?? 0}
                      />
                    </div>
                  )}
                </Col>
              );
            })}
          </Row>
        </Spin>
      )}
      <ChatImComponent callback={() => refetch()} />
    </>
  );
};

export default ProjectPage;
