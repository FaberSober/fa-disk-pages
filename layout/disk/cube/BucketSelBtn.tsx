import { CheckOutlined, SwapOutlined, PlusOutlined, SearchOutlined, SettingOutlined } from '@ant-design/icons';
import FaIconDisplay from '@features/fa-admin-pages/components/icons/FaIconDisplay';
import { menuIconValue } from '@features/fa-admin-pages/components/icons/RbacMenuIcon';
import { MenuLayoutContext } from '@features/fa-admin-pages/layout';
import { FaUiContext, FaUtils, useApiLoading } from '@fa/ui';
import { Button, Empty, Input, Popover, Spin } from 'antd';
import { useContext, useState } from 'react';
import { DEFAULT_BUCKET_ICON, formatBucketQuota } from '@features/fa-disk-pages/bucketMetadata';
import { DiskContext } from '@/layout';
import { storeBucketApi } from '@/services';
import type { Disk } from '@/types';
import StoreBucketModal from '../../../pages/admin/disk/buckets/modal/StoreBucketModal';
import './BucketSelBtn.scss';

const bucketManagementPath = '/admin/disk/buckets';

function formatCapacity(bucket: Disk.StoreBucket) {
  const used = FaUtils.sizeToHuman(bucket.size ?? 0);
  if (bucket.quotaBytes == null) return used;
  return `${used} / ${formatBucketQuota(bucket.quotaBytes)}`;
}

export type BucketSelBtnProps = Record<string, never>;

export default function BucketSelBtn() {
  const { bucket, changeBucket } = useContext(DiskContext);
  const { addTab } = useContext(MenuLayoutContext);
  const { permissions } = useContext(FaUiContext);
  const canManage = permissions.includes(bucketManagementPath);
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [buckets, setBuckets] = useState<Disk.StoreBucket[]>([]);
  const loading = useApiLoading([storeBucketApi.getUrl('getMyList')]);

  function refreshList() {
    storeBucketApi.getMyList().then((res) => {
      if (res.data) setBuckets(res.data);
    });
  }

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen);
    if (nextOpen) {
      setSearch('');
      refreshList();
    }
  }

  function openManagement() {
    setOpen(false);
    addTab({ key: bucketManagementPath, path: bucketManagementPath, name: '文件仓库', closeable: true });
  }

  const query = search.trim().toLowerCase();
  const visibleBuckets = buckets.filter((item) => item.name.toLowerCase().includes(query));
  const currentBucket = buckets.find((item) => item.id === bucket.id) ?? bucket;

  return (
    <Popover
      placement="bottomLeft"
      arrow={false}
      trigger="click"
      open={open}
      onOpenChange={handleOpenChange}
      styles={{ container: { padding: 0, background: 'transparent', borderRadius: 14 } }}
      content={
        <section className="fa-disk-bucket-panel" aria-label="切换文件仓库">
          <header className="fa-disk-bucket-panel-header">
            <strong>切换文件仓库</strong>
            <span>{buckets.length} 个仓库</span>
          </header>
          <div className="fa-disk-bucket-panel-search">
            <Input
              allowClear
              aria-label="搜索仓库名称"
              placeholder="搜索仓库名称…"
              prefix={<SearchOutlined />}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
          <Spin spinning={loading}>
            <div className="fa-disk-bucket-panel-list">
              {visibleBuckets.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="fa-disk-bucket-option"
                  aria-pressed={item.id === bucket.id}
                  onClick={() => {
                    if (item.id !== bucket.id) changeBucket(item.id);
                    setOpen(false);
                  }}
                >
                  <span className="fa-disk-bucket-icon">
                    <FaIconDisplay value={menuIconValue(item) ?? { type: 'builtin', value: DEFAULT_BUCKET_ICON }} />
                  </span>
                  <span className="fa-disk-bucket-info">
                    <strong title={item.name}>{item.name}</strong>
                    <span>{formatCapacity(item)} · {(item.fileCount ?? 0).toLocaleString()} 个文件</span>
                  </span>
                  {item.id === bucket.id && <CheckOutlined />}
                </button>
              ))}
              {!loading && visibleBuckets.length === 0 && (
                <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={query ? '未找到匹配的仓库' : '暂无文件仓库'} />
              )}
            </div>
          </Spin>
          {canManage && (
            <footer className="fa-disk-bucket-panel-footer">
              <StoreBucketModal
                title="新建文件仓库"
                fetchFinish={() => {
                  setSearch('');
                  refreshList();
                }}
              >
                <Button type="link" icon={<PlusOutlined />}>新建仓库</Button>
              </StoreBucketModal>
              <Button type="link" icon={<SettingOutlined />} onClick={openManagement}>仓库管理</Button>
            </footer>
          )}
        </section>
      }
    >
      <Button block type="primary" className="fa-disk-bucket-trigger" aria-expanded={open}>
        <span className="fa-disk-bucket-info">
          <strong title={currentBucket.name}>{currentBucket.name}</strong>
          <span>{formatCapacity(currentBucket)}</span>
        </span>
        <SwapOutlined rotate={90} aria-hidden="true" />
      </Button>
    </Popover>
  );
}
