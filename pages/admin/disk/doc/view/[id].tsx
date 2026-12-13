import { type FilePreviewResource, PageLoading } from '@fa/ui';
import { FaFileUrlView } from '@features/fa-admin-pages/components/file';
import { storeFileApi } from '@features/fa-disk-pages/services';
import { Empty } from 'antd';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';

export default function DocView() {
  const { id } = useParams();
  const storeFileId = Number(id);
  if (!Number.isSafeInteger(storeFileId) || storeFileId <= 0) return <Empty description="无效的网盘文件编号" />;
  return <DiskPreview key={storeFileId} storeFileId={storeFileId} />;
}

function DiskPreview({ storeFileId }: { storeFileId: number }) {
  const [resource, setResource] = useState<FilePreviewResource | null>();

  useEffect(() => {
    let active = true;
    storeFileApi.createAccessResource(storeFileId)
      .then(({ data }) => {
        if (active) setResource(data);
      })
      .catch(() => {
        if (active) setResource(null);
      });
    return () => { active = false; };
  }, [storeFileId]);

  if (resource === undefined) return <PageLoading />;
  if (!resource) return <Empty description="无法加载文件预览" />;
  return (
    <div className="fa-full-content">
      <FaFileUrlView url={resource.previewUrl} filename={resource.filename} />
    </div>
  );
}
