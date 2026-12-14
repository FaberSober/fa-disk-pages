import { FaFileView } from '@features/fa-admin-pages/components/file';
import { storeFileApi } from '@features/fa-disk-pages/services';
import { Empty } from 'antd';
import { useParams } from 'react-router-dom';

export default function DocView() {
  const { id } = useParams();
  const storeFileId = Number(id);
  if (!Number.isSafeInteger(storeFileId) || storeFileId <= 0) return <Empty description="无效的网盘文件编号" />;
  return (
    <div className="fa-full-content">
      <FaFileView fileId={String(storeFileId)} loadResource={storeFileApi.getPreviewResource} />
    </div>
  );
}
