import { useContext, useEffect } from 'react';
import { SearchOutlined } from '@ant-design/icons';
import { Button, Form, Input, Space } from 'antd';
import { AuthDelBtn, BaseBizTable, BaseTableUtils, clearForm, CompactSystemList, FaberTable, FaUtils, useDelete, useTableQueryParams } from '@fa/ui';
import { Disk } from '@/types';
import { storeFileApi as api } from '@/services';
import { DiskContext } from '@/layout';

import StoreFileNameCell, { StoreFilePathCell } from '../StoreFileNameCell';

const serviceName = '最近文件';
const biz = 'disk_store_file_recent';

/**
 * STORE-库最近文件
 */
export default function StoreFileRecentList() {
  const { bucket } = useContext(DiskContext);
  const [form] = Form.useForm();

  const {
    queryParams,
    setFormValues,
    handleTableChange,
    setSceneId,
    setConditionList,
    fetchPageList,
    setExtraParams,
    loading,
    list,
    paginationProps,
  } = useTableQueryParams<Disk.StoreFile>(
    api.queryFilePage,
    { extraParams: { dir: false, bucketId: bucket.id }, sorter: { field: 'updTime', order: 'descend' } },
    serviceName,
  );

  useEffect(() => {
    setExtraParams({ dir: false, bucketId: bucket.id });
  }, [bucket]);

  const [handleDelete] = useDelete<number>(api.remove, fetchPageList, serviceName);

  /** 生成表格字段List */
  function genColumns() {
    const { sorter } = queryParams;
    return [
      BaseTableUtils.genIdColumn('ID', 'id', 70, sorter),
      {
        ...BaseTableUtils.genSimpleSorterColumn('文件名', 'name', undefined, sorter),
        render: (_val, r) => <StoreFileNameCell file={r} />,
      },
      {
        title: '所在目录',
        dataIndex: 'fullPath',
        width: 180,
        tcChecked: true,
        render: (_, file) => <StoreFilePathCell value={file.fullPath} />,
      },
      {
        ...BaseTableUtils.genSimpleSorterColumn('大小', 'size', 120, sorter),
        align: 'right',
        render: (val) => FaUtils.sizeToHuman(val),
      },
      ...BaseTableUtils.genCtrColumns(sorter),
      ...BaseTableUtils.genUpdateColumns(sorter),
      {
        title: '操作',
        dataIndex: 'menu',
        align: 'right',
        className: 'fa-system-list-operation',
        render: (_, r) => (
          <Space>
            <AuthDelBtn showIcon={false} handleDelete={() => handleDelete(r.id)} />
          </Space>
        ),
        width: 80,
        fixed: 'right',
        tcRequired: true,
        tcType: 'menu',
      },
    ] as FaberTable.ColumnsProp<Disk.StoreFile>[];
  }

  return (
    <CompactSystemList
      title={serviceName}
      query={
        <Form form={form} layout="inline" colon={false} className="fa-system-list-query" onFinish={setFormValues}>
          <Form.Item name="name" label="文件名">
            <Input placeholder="请输入文件名" allowClear />
          </Form.Item>
          <Space>
            <Button type="primary" htmlType="submit" loading={loading} icon={<SearchOutlined />}>查询</Button>
            <Button onClick={() => clearForm(form)}>重置</Button>
          </Space>
        </Form>
      }
    >
      <BaseBizTable
        className="fa-system-list-table"
        scrollbarPosition="bottom"
        columnConfigInToolbar
        rowKey="id"
        biz={biz}
        columns={genColumns()}
        pagination={paginationProps}
        loading={loading}
        dataSource={list}
        onChange={handleTableChange}
        refreshList={() => fetchPageList()}
        batchDelete={(ids) => api.removeBatchByIds(ids)}
        onSceneChange={(v) => setSceneId(v)}
        onConditionChange={(cL) => setConditionList(cL)}
        showComplexQuery={false}
      />
    </CompactSystemList>
  );
}
