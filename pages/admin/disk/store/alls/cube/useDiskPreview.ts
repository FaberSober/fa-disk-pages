import { supportsPreview } from '@features/fa-admin-pages/components/file/previewKind';
import { MenuLayoutContext } from '@features/fa-admin-pages/layout';
import type { Disk } from '@features/fa-disk-pages/types';
import { useContext } from 'react';

export function isPreviewDocument(file: Disk.StoreFile) {
  const ext = file.type || file.name.split('.').pop() || '';
  return !file.dir && supportsPreview(ext);
}

export function useDiskPreview() {
  const { addTab } = useContext(MenuLayoutContext);
  return (file: Disk.StoreFile) => {
    const path = `/admin/disk/doc/view/${file.id}`;
    addTab({ key: path, path, name: file.name, type: 'inner', closeable: true });
  };
}
