import { useContext, useEffect } from 'react';
import { SearchOutlined } from '@ant-design/icons';
import { Button, Form, Input, Modal, Space } from 'antd';
import { AuthDelBtn, BaseBizTable, BaseTableUtils, clearForm, CompactSystemList, FaberTable, Fa, FaUtils, useDelete, useTableQueryParams } from '@fa/ui';
import { Disk } from '@/types';
import { storeFileApi as api } from '@/services';
import { DiskContext } from '@/layout';
import StoreFilePutBackToModal from "@features/fa-disk-pages/pages/admin/disk/store/recycle/modal/StoreFilePutBackToModal";

import StoreFileNameCell, { StoreFilePathCell } from '../StoreFileNameCell';

const serviceName = '回收站';
const biz = 'disk_store_file_recycle';

/**
 * STORE-库回收站
 */
export default function StoreFileRecycleList() {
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
    api.queryTrashFilePage,
    { extraParams: { deleteAction: true, bucketId: bucket.id }, sorter: { field: 'updTime', order: 'descend' } },
    serviceName,
  );

  useEffect(() => {
    setExtraParams({ deleteAction: true, bucketId: bucket.id });
  }, [bucket]);

  const [handleDelete] = useDelete<number>(api.removePer, fetchPageList, serviceName);

  function handlePutBack(ids: number[]) {
    Modal.confirm({
      title: '确认',
      content: '确认将文件放回原处？',
      onOk: (close) => {
        api.putBack(ids).then((res) => {
          FaUtils.showResponse(res, '恢复文件到原处');
          if (res?.status === Fa.RES_CODE.OK) {
            close();
            fetchPageList();
          }
        });
      },
    });
  }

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
        ...BaseTableUtils.genSimpleSorterColumn('大小', 'size', 100, sorter),
        align: 'right',
        render: (_, file) => file.dir ? `${file.size} 项` : FaUtils.sizeToHuman(file.size),
      },
      BaseTableUtils.genSimpleSorterColumn('删除时间', 'updTime', 165, sorter),
      BaseTableUtils.genSimpleSorterColumn('删除用户', 'updName', 100, sorter),
      BaseTableUtils.genSimpleSorterColumn('删除 IP', 'updHost', 132, sorter),
      {
        title: '操作',
        dataIndex: 'menu',
        align: 'right',
        className: 'fa-system-list-operation',
        render: (_, file) => <AuthDelBtn showIcon={false} handleDelete={() => handleDelete(file.id)} />,
        width: 70,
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
        batchDelete={(ids) => api.removePerBatchByIds(ids)}
        onSceneChange={(v) => setSceneId(v)}
        onConditionChange={(cL) => setConditionList(cL)}
        showComplexQuery={false}
        batchDelBtn="彻底删除"
        renderCheckBtns={(rowKeys: any[]) => {
          return (
            <Space>
              <Button onClick={() => handlePutBack(rowKeys)}>恢复到原处</Button>
              <StoreFilePutBackToModal fileIds={rowKeys} fetchFinish={fetchPageList} />
            </Space>
          );
        }}
      />
    </CompactSystemList>
  );
}
