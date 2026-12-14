import { MenuLayoutContext } from '@features/fa-admin-pages/layout';
import type { Disk } from '@features/fa-disk-pages/types';
import { useContext } from 'react';

export function isDiskPdf(file: Disk.StoreFile) {
  return !file.dir && (file.type?.toLowerCase() === 'pdf' || /[.]pdf$/i.test(file.name));
}

export function useDiskPreview() {
  const { addTab } = useContext(MenuLayoutContext);
  return (file: Disk.StoreFile) => {
    const path = `/admin/disk/doc/view/${file.id}`;
    addTab({ key: path, path, name: file.name, type: 'inner', closeable: true });
  };
}
