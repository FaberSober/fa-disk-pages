import { StoreTagTreeSelect } from "@/components";
import { DiskContext } from '@/layout';
import { storeFileApi } from '@/services';
import { Disk } from '@/types';
import { DownloadOutlined, PlusOutlined } from '@ant-design/icons';
import { BaseTableUtils, CompactSystemList, Fa, FaUtils, useApiLoading } from '@fa/ui';
import { Button, Checkbox, Input, Modal, Pagination, Select, Space, TreeSelect } from 'antd';
import { isNil, trim } from 'lodash';
import { useContext, useEffect, useRef, useState } from 'react';
import { useLocalStorageState } from 'ahooks';
import { FileGrid, FileTable, StoreDirPath, StoreUploadFile, ViewTypeToggle } from './cube';
import './index.scss';
import { StoreDirModal, StoreFileCopyToModal, StoreFileMoveToModal, StoreFileTagsModal } from './modal';

/**
 * 网盘-全部文件
 * @author xu.pengfei
 * @date 2022/12/22 10:39
 */
export default function index() {
  const { bucket } = useContext(DiskContext);
  const [loaded, setLoaded] = useState<boolean>(false);

  const [viewType, setViewType] = useLocalStorageState<string>('disk.store.alls.viewType', { defaultValue: 'list' }); // 1-列表，2-网格
  const [dirId, setDirId] = useState(Fa.Constant.TREE_SUPER_ROOT_ID); // 当前选中的文件夹ID
  const [array, setArray] = useState<Disk.StoreFile[]>([]); // 当前展示的文件列表
  const [selectedRowKeys, setSelectedRowKeys] = useState<any[]>([]); // 选中的文件ids
  const [search, setSearch] = useState<string>(''); // 搜索名称
  const [recursive, setRecursive] = useState<boolean>(true); // 是否及联查询
  const [tagQueryType, setTagQueryType] = useState<number>(1); // 标签搜索-类型：1-同时满足，2-满足其一
  const [tagIds, setTagIds] = useState<number[]>([]); // 标签搜索-选中标签
  const [sorter, setSorter] = useState<Fa.Sorter>({ field: 'name', order: 'ascend' }); // 排序-字段
  const [pagination, setPagination] = useState({ current: 1, pageSize: 20, total: 0 });
  const requestIdRef = useRef(0);

  useEffect(() => {
    if (dirId !== Fa.Constant.TREE_SUPER_ROOT_ID) {
      setDirId(Fa.Constant.TREE_SUPER_ROOT_ID);
    } else {
      if (!loaded) {
        setLoaded(true);
        return;
      }
      refreshDir();
    }
  }, [bucket]);

  useEffect(() => {
    refreshDir(1);
  }, [dirId, tagQueryType, tagIds, sorter, recursive]);

  useEffect(() => () => {
    requestIdRef.current += 1;
  }, []);

  async function refreshDir(current = 1, pageSize = pagination.pageSize) {
    const requestId = ++requestIdRef.current;
    setSelectedRowKeys([]);

    const params: Fa.BasePageQuery<Disk.StoreFileQuery> = {
      current,
      pageSize,
      query: {
        bucketId: bucket.id,
        parentId: dirId,
        tagQueryType,
        tagIds,
        fullPath: '',
        name: '',
      },
      sorter: `dir DESC, ${BaseTableUtils.getSorter(sorter) || 'name ASC'}, id ASC`,
    };
    if (trim(search) !== '' || tagIds.length > 0) {
      if (recursive) {
        const ret = await storeFileApi.treePathLine(dirId);
        if (requestId !== requestIdRef.current) return;
        const fullPathList = ret.data;
        params.query.fullPath = ['#全部文件#', ...fullPathList.map((i) => `#${i.name}#`)].join(',');
        params.query.parentId = undefined;
      }
      params.query.name = trim(search);
    }
    const res = await storeFileApi.queryFilePage(params);
    if (requestId !== requestIdRef.current) return;
    setArray(res.data.rows);
    setPagination({
      current: Number(res.data.pagination.current),
      pageSize: Number(res.data.pagination.pageSize),
      total: Number(res.data.pagination.total),
    });
  }

  function handleBatchDownload() {
    if (isNil(selectedRowKeys) || selectedRowKeys.length === 0) return;

    storeFileApi.downloadZip(selectedRowKeys);
  }

  function handleBatchDelete() {
    if (isNil(selectedRowKeys) || selectedRowKeys.length === 0) return;

    Modal.confirm({
      title: '删除',
      content: `确认删除勾选中的 ${selectedRowKeys.length} 条数据？`,
      okText: '删除',
      okType: 'danger',
      onOk: async (close) => {
        storeFileApi.removeBatchByIds(selectedRowKeys).then((res) => {
          FaUtils.showResponse(res, '批量删除');
          if (res?.status === Fa.RES_CODE.OK) {
            refreshDir();
            close();
          }
        });
      },
    });
  }

  const loadingDir = useApiLoading([storeFileApi.getUrl('queryFilePage')]);
  const loadingDownloadZip = useApiLoading([storeFileApi.getUrl('downloadZip')]);
  const loadingRemoveBatchByIds = useApiLoading([storeFileApi.getUrl('removeBatchByIds')]);
  const paginationProps = {
    ...pagination,
    size: 'small' as const,
    showSizeChanger: true,
    showQuickJumper: true,
    showTotal: (total: number) => `共 ${total} 个条目`,
    pageSizeOptions: ['10', '20', '50', '100'],
    onChange: refreshDir,
  };
  return (
    <CompactSystemList footer={viewType === 'kanban' && <Pagination {...paginationProps} style={{ marginInlineStart: 'auto' }} />}>
      <div className="fa-disk-file-toolbar">
        <Space wrap className="fa-flex-1">
          <StoreDirPath dirId={dirId} onClick={setDirId} />
          <Input.Group compact style={{ display: 'flex' }}>
            <Select
              value={recursive}
              onChange={(v) => setRecursive(v)}
              options={[
                { label: '及联查询', value: true },
                { label: '当前目录', value: false },
              ]}
            />
            <Input.Search
              style={{ flex: 1 }}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onSearch={() => refreshDir(1)}
              placeholder="请输入名称"
            />
          </Input.Group>

          <Input.Group compact>
            <Select
              value={tagQueryType}
              onChange={(v) => setTagQueryType(v)}
              options={[
                { label: '同时满足', value: 1 },
                { label: '满足其一', value: 2 },
              ]}
            />
            <StoreTagTreeSelect
              value={tagIds}
              onChange={(v) => setTagIds(v)}
              multiple
              showCheckedStrategy={TreeSelect.SHOW_ALL}
              style={{ flex: 1, minWidth: 200 }}
            />
          </Input.Group>
        </Space>

        <Space>
          <StoreDirModal title="新建目录" dirId={dirId} fetchFinish={refreshDir}>
            <Button icon={<PlusOutlined />}>新建目录</Button>
          </StoreDirModal>
          <StoreUploadFile dirId={dirId} onSuccess={refreshDir} />
          <ViewTypeToggle value={viewType} onChange={setViewType} />
        </Space>
      </div>

      {/* selected rows */}
      {selectedRowKeys.length > 0 && (
        <div className="fa-disk-file-selection">
          <Space wrap>
            <Checkbox
              indeterminate={selectedRowKeys.length < array.length}
              checked={selectedRowKeys.length === array.length}
              onChange={() => {
                if (selectedRowKeys.length < array.length) {
                  setSelectedRowKeys(array.map((i) => i.id));
                } else {
                  setSelectedRowKeys([]);
                }
              }}
            >
              <span style={{ marginLeft: 6 }}>
                已选<a style={{ margin: '0 4px' }}>{selectedRowKeys.length}</a>项
              </span>
            </Checkbox>
            <Button onClick={handleBatchDownload} loading={loadingDownloadZip} icon={<DownloadOutlined />}>
              打包下载
            </Button>
            <StoreFileTagsModal fileIds={selectedRowKeys} fetchFinish={refreshDir} />
            <StoreFileMoveToModal fileIds={selectedRowKeys} fetchFinish={refreshDir} />
            <StoreFileCopyToModal fileIds={selectedRowKeys} fetchFinish={refreshDir} />
            <Button onClick={handleBatchDelete} loading={loadingRemoveBatchByIds} danger>
              删除
            </Button>
          </Space>
          <Button type="text" onClick={() => setSelectedRowKeys([])}>取消选择</Button>
        </div>
      )}

      {/* Dir & File List */}
      <div className="fa-flex-1 fa-relative" style={{
        display: viewType === 'list' ? 'flex' : undefined,
        flexDirection: 'column',
        minHeight: 0,
        overflow: viewType === 'kanban' ? 'auto' : 'hidden',
      }}>
        {viewType === 'list' && (
          <FileTable
            showHeader={selectedRowKeys.length === 0}
            dirId={dirId}
            onRefresh={refreshDir}
            loading={loadingDir}
            dataSource={array}
            pagination={paginationProps}
            rowSelection={{
              selectedRowKeys: selectedRowKeys,
              onChange: (ks) => {
                setSelectedRowKeys(ks);
              },
            }}
            onChange={(_pagination, _filters, nextSorter, { action }) => {
              if (action !== 'sort' || Array.isArray(nextSorter)) return;
              setSorter({ field: String(nextSorter.field ?? 'name'), order: nextSorter.order ?? 'ascend' });
            }}
            onIntoDir={(v) => setDirId(v)}
            showPath={trim(search) !== '' || tagIds.length > 0}
          />
        )}

        {viewType === 'kanban' && (
          <FileGrid
            dirId={dirId}
            files={array}
            selectedRowKeys={selectedRowKeys}
            total={pagination.total}
            onSelectedChange={(v) => setSelectedRowKeys(v)}
            showHeader={selectedRowKeys.length === 0}
            onRefresh={refreshDir}
            onIntoDir={(v) => setDirId(v)}
          />
        )}
      </div>
    </CompactSystemList>
  );
}
