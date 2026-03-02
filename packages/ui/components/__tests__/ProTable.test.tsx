import { render } from '@testing-library/react';
import { ProForm } from '../ProForm';
import { ProTable } from '../ProTable';

describe('ProUI Components Snapshot Tests', () => {
  it('ProTable matches snapshot with basic schema', () => {
    const schema = [
      { dataIndex: 'name', title: 'Asset Name' },
      { dataIndex: 'status', title: 'Status', valueEnum: { 'ACTIVE': { text: 'Active' } } }
    ];
    const data = [{ id: '1', name: 'Test Asset', status: 'ACTIVE' }];
    const { asFragment } = render(<ProTable schema={schema as any} mockData={data} />);
    expect(asFragment()).toMatchSnapshot();
  });

  it('ProForm matches snapshot with basic schema', () => {
    const schema = [
      { dataIndex: 'name', title: 'Asset Name', valueType: 'text' },
      { dataIndex: 'date', title: 'Purchase Date', valueType: 'date' }
    ];
    const { asFragment } = render(<ProForm schema={schema as any} />);
    expect(asFragment()).toMatchSnapshot();
  });
});
