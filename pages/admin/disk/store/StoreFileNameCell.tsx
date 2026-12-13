import { TableTextCell } from '@fa/ui';
import { FileTypeIcon } from '@/components';
import type { Disk } from '@/types';

export default function StoreFileNameCell({ file }: { file: Disk.StoreFile }) {
  return (
    <div className="fa-store-history-file">
      <FileTypeIcon name={file.name} directory={file.dir} />
      <div className="fa-store-history-file-text">
        <TableTextCell value={file.name} ellipsis />
      </div>
    </div>
  );
}

export function StoreFilePathCell({ value }: { value?: string }) {
  const path = value?.split(',').map((part) => part.trim().replaceAll('#', '')).filter(Boolean).join('/');
  return <TableTextCell value={path} ellipsis />;
}