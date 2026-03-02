/*
 * @Author: Marlon.M
 * @Email: maiguangyang@163.com
 * @Date: 2026-03-02 14:28:56
 */
import { useTableEngine } from '@packages/core/hooks';
import { ProForm, ProTable } from '@packages/ui/components';
import { Button, Modal } from 'antd';
import { useState } from 'react';
import { useGetProjectListQuery } from '~@/__generated__/gql';
import styles from './index.module.css';
import { mockProjectFixtures } from './project.mock';
import { projectSchema } from './project.schema';

export default function ProjectPage() {
  const engine = useTableEngine(10);
  const queryFn = useGetProjectListQuery({ variables: { pagination: engine.state.pagination } });
  
  const [isAddModalVisible, setAddModalVisible] = useState(false);

  return (
    <div className={styles.projectModuleWrapper}>
      <div className={styles.header}>
        <h2>Project Management</h2>
        <Button type="primary" onClick={() => setAddModalVisible(true)}>Create Project</Button>
      </div>

      <ProTable 
        schema={projectSchema} 
        request={queryFn}
        mockData={process.env.NODE_ENV === 'test' ? mockProjectFixtures : mockProjectFixtures} 
      />

      <Modal 
        title="Create New Project" 
        open={isAddModalVisible} 
        onCancel={() => setAddModalVisible(false)}
        footer={null}
        destroyOnClose
      >
        <ProForm 
          schema={projectSchema} 
          onSubmit={(vals) => {
            console.log('Submitted values:', vals);
            setAddModalVisible(false);
          }} 
        />
      </Modal>
    </div>
  );
}
