import type { ProSchema } from '@packages/core/types/schema';
import { Button, DatePicker, Form, Input, InputNumber, Select } from 'antd';
import styles from './ProForm.module.css';

interface ProFormProps<RecordType> {
  schema: ProSchema<RecordType>[];
  onSubmit?: (values: Partial<RecordType>) => void;
  initialValues?: Partial<RecordType>;
  loading?: boolean;
}

export function ProForm<RecordType>({ schema, onSubmit, initialValues, loading }: ProFormProps<RecordType>) {
  const [form] = Form.useForm();

  const renderField = (item: ProSchema<RecordType>) => {
    switch (item.valueType) {
      case 'select':
        return (
          <Select options={Object.entries(item.valueEnum || {}).map(([val, def]) => ({ label: def.text, value: val }))} />
        );
      case 'number':
        return <InputNumber style={{ width: '100%' }} />;
      case 'date':
      case 'dateTime':
        return <DatePicker style={{ width: '100%' }} showTime={item.valueType === 'dateTime'} />;
      default:
        return <Input />;
    }
  };

  return (
    <div className={styles.formWrapper}>
      <Form form={form} layout="vertical" initialValues={initialValues} onFinish={onSubmit}>
        {schema.filter(item => !item.hideInForm).map(item => (
          <Form.Item 
            key={item.dataIndex as string} 
            name={item.dataIndex as string} 
            label={item.title} 
            rules={item.formRules}
          >
            {renderField(item)}
          </Form.Item>
        ))}
        <Form.Item>
          <Button type="primary" htmlType="submit" loading={loading} className={styles.submitBtn}>
            Submit
          </Button>
        </Form.Item>
      </Form>
    </div>
  );
}
