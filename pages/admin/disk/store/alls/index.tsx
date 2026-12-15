import { FaFileView } from '@features/fa-admin-pages/components/file';
import { StoreTagTreeSelect } from "@/components";
import { DiskContext } from '@/layout';
import { storeFileApi } from '@/services';
import { Disk } from '@/types';
import { CloseOutlined, DownloadOutlined, PlusOutlined } from '@ant-design/icons';
import { BaseTableUtils, CompactSystemList, Fa, FaUtils, useApiLoading } from '@fa/ui';
import { Button, Checkbox, Input, Modal, Pagination, Select, Space, Splitter, TreeSelect } from 'antd';
import { isNil, trim } from 'lodash';
import { useContext, useEffect, useRef, useState } from 'react';
import { useLocalStorageState, useSize } from 'ahooks';
import { FileGrid, FileTable, StoreDirPath, StoreUploadFile, ViewTypeToggle } from './cube';
import FileContextMenu from './cube/FileContextMenu';
import FileSaveDetail from './cube/FileSaveDetail';
import { useDiskPreview } from './cube/useDiskPreview';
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
  const [reloadContainer, setReloadContainer] = useState<HTMLSpanElement | null>(null);
  const { panel, preview, showDetail, close } = useDiskPreview(array);
  const listRef = useRef<HTMLDivElement>(null);
  const listSize = useSize(listRef);
  const showHeader = selectedRowKeys.length === 0;
  const showTableHeader = viewType === 'list' && showHeader;
  const tableHeaderSize = useSize(() => showTableHeader ? listRef.current?.querySelector('thead') : null);
  const [dragWidth, setDragWidth] = useState<number>();
  const [previewWidth = 48, setPreviewWidth] = useLocalStorageState<number>('disk.store.alls.previewWidthPercent', { defaultValue: 48 });
  const [editingId, setEditingId] = useState<number>();
  const [dialog, setDialog] = useState<'tags' | 'move' | 'copy'>();
  const createRef = useRef<HTMLButtonElement>(null);
  const uploadRef = useRef<HTMLButtonElement>(null);
  const requestIdRef = useRef(0);

  useEffect(() => {
    close();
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
    close();
  }, [dirId]);

  useEffect(() => {
    refreshDir(1);
  }, [dirId, tagQueryType, tagIds, sorter, recursive]);

  useEffect(() => () => {
    requestIdRef.current += 1;
  }, []);

  async function refreshDir(current = 1, pageSize = pagination.pageSize) {
    const requestId = ++requestIdRef.current;
    setSelectedRowKeys([]);
    setEditingId(undefined);
    setDialog(undefined);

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

  function handleDownload(i: Disk.StoreFile) {
    const tab = window.open("about:blank", "_blank");
    storeFileApi.createAccessResource(i.id).then(res => {
      if (res.data?.downloadUrl) {
        const url = new URL(res.data.downloadUrl, window.location.origin);
        if (tab) tab.location.href = url.toString();
        else window.location.href = url.toString();
      } else {
        tab?.close();
        FaUtils.showResponse(res, '下载文件');
      }
    }).catch(() => tab?.close());
  }

  function handleBatchDownload() {
    if (isNil(selectedRowKeys) || selectedRowKeys.length === 0) return;

    storeFileApi.downloadZip(selectedRowKeys);
  }

  function handleBatchDelete() {
    if (isNil(selectedRowKeys) || selectedRowKeys.length === 0) return;

    const single = selectedRowKeys.length === 1 && array.find(file => file.id === selectedRowKeys[0]);
    Modal.confirm({
      title: '删除',
      content: single ? `确认删除“${single.name}”？` : `确认删除勾选中的 ${selectedRowKeys.length} 条数据？`,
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
  const renameProps = {
    editingId,
    onRename: setEditingId,
    onRenamed: () => refreshDir(pagination.current),
  };
  const dialogProps = {
    fileIds: selectedRowKeys,
    open: true,
    onCancel: () => setDialog(undefined),
    fetchFinish: () => refreshDir(pagination.current),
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
            <Button ref={createRef} icon={<PlusOutlined />}>新建目录</Button>
          </StoreDirModal>
          <StoreUploadFile buttonRef={uploadRef} dirId={dirId} onSuccess={refreshDir} />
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
            <Button onClick={() => setDialog('tags')}>打标签</Button>
            <Button onClick={() => setDialog('move')}>移动到...</Button>
            <Button onClick={() => setDialog('copy')}>复制到...</Button>
            <Button onClick={handleBatchDelete} loading={loadingRemoveBatchByIds} danger>
              删除
            </Button>
          </Space>
          <Button type="text" onClick={() => setSelectedRowKeys([])}>取消选择</Button>
        </div>
      )}

      {dialog === 'tags' && <StoreFileTagsModal {...dialogProps}><></></StoreFileTagsModal>}
      {dialog === 'move' && <StoreFileMoveToModal {...dialogProps}><></></StoreFileMoveToModal>}
      {dialog === 'copy' && <StoreFileCopyToModal {...dialogProps}><></></StoreFileCopyToModal>}
      <Splitter
        style={{ flex: 1, minHeight: 0 }}
        onResize={([left, right]) => {
          if (left > 0 && right > 0) setDragWidth(100 * right / (left + right));
        }}
        onResizeEnd={([left, right]) => {
          if (left > 0 && right > 0) setPreviewWidth(100 * right / (left + right));
          setDragWidth(undefined);
        }}
      >
        <Splitter.Panel size={panel ? undefined : "100%"} min="30%" style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <FileContextMenu
            key={viewType}
            files={array}
            selected={selectedRowKeys}
            select={setSelectedRowKeys}
            view={viewType}
            onOpenFile={file => setDirId(file.id)}
            onDetail={showDetail}
            onDownload={handleDownload}
            onPreview={preview}
            onRename={setEditingId}
            actions={{
              create: () => createRef.current?.click(),
              upload: () => uploadRef.current?.click(),
              list: () => setViewType('list'),
              kanban: () => setViewType('kanban'),
              refresh: () => refreshDir(pagination.current),
              zip: handleBatchDownload,
              tags: () => setDialog('tags'),
              move: () => setDialog('move'),
              copy: () => setDialog('copy'),
              delete: handleBatchDelete,
            }}
          >
            <div ref={listRef} className="fa-flex-1 fa-relative" style={{
              display: viewType === 'list' ? 'flex' : undefined,
              flexDirection: 'column',
              minHeight: 0,
              overflow: viewType === 'kanban' ? 'auto' : 'hidden',
            }}>
              {viewType === 'list' && (
                <FileTable
                  previewListWidth={panel ? listSize?.width ?? 0 : undefined}
                  showHeader={showHeader}
                  {...renameProps}
                  preview={preview}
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
                  {...renameProps}
                  preview={preview}
                  files={array}
                  selectedRowKeys={selectedRowKeys}
                  total={pagination.total}
                  onSelectedChange={(v) => setSelectedRowKeys(v)}
                  showHeader={showHeader}
                  onIntoDir={(v) => setDirId(v)}
                />
              )}
            </div>
          </FileContextMenu>
        </Splitter.Panel>
        {panel && (
          <Splitter.Panel size={`${dragWidth ?? previewWidth}%`} min="25%" max="70%" style={{ overflow: 'hidden' }}>
            <aside className="fa-disk-preview" aria-label={panel.preview ? '文件预览' : '文件详情'}>
              <header style={{ height: showTableHeader ? tableHeaderSize?.height || undefined : undefined }}>
                <strong title={panel.file.name}>{panel.file.name}</strong>
                {panel.preview && <span ref={setReloadContainer} />}
                <Button type="text" size="small" aria-label="关闭预览" icon={<CloseOutlined />} onClick={close} />
              </header>
              {panel.preview ? (
                <div className="fa-disk-preview-body">
                  <FaFileView reloadContainer={reloadContainer} fileId={String(panel.file.id)} loadResource={storeFileApi.getPreviewResource} />
                </div>
              ) : (
                <div className="fa-disk-preview-details fa-p12">
                  <FileSaveDetail key={panel.file.id} id={panel.file.id} />
                </div>
              )}
            </aside>
          </Splitter.Panel>
        )}
      </Splitter>
    </CompactSystemList>
  );
}
