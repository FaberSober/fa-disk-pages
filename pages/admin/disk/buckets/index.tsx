import { useContext } from 'react';
import { SearchOutlined } from '@ant-design/icons';
import { Button, Form, Input, Space } from 'antd';
import { AuthDelBtn, BaseBizTable, BaseDrawer, BaseTableUtils, clearForm, CompactSystemList, type FaberTable, FaUtils, isTableEmptyValue, TableActionButton, TableEmptyValue, TableTextCell, useDelete, useTableQueryParams } from '@fa/ui';
import { SearchGrid } from '@features/fa-admin-pages/components';
import FaIconDisplay from '@features/fa-admin-pages/components/icons/FaIconDisplay';
import { menuIconValue } from '@features/fa-admin-pages/components/icons/RbacMenuIcon';
import { DEFAULT_BUCKET_ICON, formatBucketQuota } from '@features/fa-disk-pages/bucketMetadata';
import type { Disk } from '@/types';
import StoreBucketModal from './modal/StoreBucketModal';
import { storeBucketApi as api } from '@/services';
import { UserLayoutContext } from "@/layout";
import BucketUserList from "./cube/BucketUserList";

const serviceName = '文件仓库';
const biz = 'disk_store_bucket';
const numericColumns = new Set(['size', 'quotaBytes', 'fileCount', 'dirCount']);
const timeColumns = new Set(['crtTime', 'updTime']);

/**
 * STORE-库表格查询
 */
export default function StoreBucketList() {
  const { user } = useContext(UserLayoutContext);
  const [form] = Form.useForm();

  const { queryParams, setFormValues, handleTableChange, setSceneId, setConditionList, fetchPageList, loading, list, paginationProps } =
    useTableQueryParams<Disk.StoreBucket>(api.page, { extraParams: { crtUser: user.id } }, serviceName);

  const [handleDelete] = useDelete<number>(api.remove, fetchPageList, serviceName);

  /** 生成表格字段List */
  function genColumns() {
    const { sorter } = queryParams;
    const columns: FaberTable.ColumnsProp<Disk.StoreBucket>[] = [
      { ...BaseTableUtils.genIdColumn('ID', 'id', 70, sorter), className: 'fa-system-list-number' },
      {
        ...BaseTableUtils.genEllipsisSorterColumn('库名称', 'name', undefined, sorter),
        render: (_, record) => (
          <div className="fa-flex-row-center" style={{ gap: 8, minWidth: 0 }}>
            <span aria-hidden="true" style={{ display: 'flex', flexShrink: 0 }}><FaIconDisplay value={menuIconValue(record) ?? { type: 'builtin', value: DEFAULT_BUCKET_ICON }} /></span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <TableTextCell value={record.name} />
            </div>
          </div>
        ),
      },
      {
        ...BaseTableUtils.genSimpleSorterColumn('总文件大小', 'size', 120, sorter),
        render: (value) => isTableEmptyValue(value) ? <TableEmptyValue /> : FaUtils.sizeToHuman(value),
      },
      {
        ...BaseTableUtils.genSimpleSorterColumn('仓库配额', 'quotaBytes', 120, sorter),
        render: (_, record) => record.quotaBytes == null ? <TableEmptyValue /> : formatBucketQuota(record.quotaBytes),
      },
      BaseTableUtils.genSimpleSorterColumn('文件数量', 'fileCount', 120, sorter),
      BaseTableUtils.genSimpleSorterColumn('目录数量', 'dirCount', 120, sorter),
      ...BaseTableUtils.genCtrColumns(sorter),
      ...BaseTableUtils.genUpdateColumns(sorter),
      {
        title: '操作',
        dataIndex: 'menu',
        render: (_, r) => (
          <Space size={2}>
            <BaseDrawer title={`${r.name} · 用户`} triggerDom={<TableActionButton>用户</TableActionButton>} bodyStyle={{ padding: 0 }}>
              <BucketUserList bucketId={r.id} />
            </BaseDrawer>
            <StoreBucketModal editBtn title="编辑文件仓库" record={r} fetchFinish={fetchPageList} />
            <AuthDelBtn showIcon={false} handleDelete={() => handleDelete(r.id)} />
          </Space>
        ),
        width: 120,
        minWidth: 120,
        fixed: 'right',
        tcRequired: true,
        tcType: 'menu',
      },
    ];
    return columns.map((column) => {
      const key = column.dataIndex;
      if (typeof key !== 'string' || (!numericColumns.has(key) && !timeColumns.has(key))) return column;
      return {
        ...column,
        className: 'fa-system-list-number',
        width: timeColumns.has(key) ? 184 : column.width,
        align: numericColumns.has(key) ? 'right' : column.align,
      };
    });
  }

  return (
    <CompactSystemList
      title="我创建的文件仓库"
      query={
        <SearchGrid
          form={form}
          layout="inline"
          labelCol={{}}
          colon={false}
          className="fa-system-list-query"
          onFinish={setFormValues}
          btns={
            <>
              <Button type="primary" htmlType="submit" loading={loading} icon={<SearchOutlined />}>查询</Button>
              <Button onClick={() => clearForm(form)}>重置</Button>
            </>
          }
        >
          <Form.Item name="name" label="库名称">
            <Input placeholder="请输入仓库名称" allowClear />
          </Form.Item>
        </SearchGrid>
      }
    >
      <BaseBizTable
        rowKey="id"
        biz={biz}
        className="fa-system-list-table"
        scrollbarPosition="bottom"
        columnConfigInToolbar
        showCheckbox={list.length > 0}
        topBtns={<StoreBucketModal addBtn title="新建文件仓库" fetchFinish={fetchPageList} />}
        columns={genColumns()}
        pagination={paginationProps}
        loading={loading}
        dataSource={list}
        onChange={handleTableChange}
        refreshList={() => fetchPageList()}
        batchDelete={(ids) => api.removeBatchByIds(ids)}
        onSceneChange={(v) => setSceneId(v)}
        onConditionChange={(cL) => setConditionList(cL)}
      />
    </CompactSystemList>
  );
}
