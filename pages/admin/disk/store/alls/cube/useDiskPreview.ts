import { isEmbeddedDocument, previewKind } from '@features/fa-admin-pages/components/file/previewKind';
import type { Disk } from '@features/fa-disk-pages/types';
import { useEffect, useState } from 'react';

export function isPreviewDocument(file: Pick<Disk.StoreFile, 'name' | 'type' | 'dir'>) {
  const ext = file.type && !file.type.includes('/') ? file.type : file.name.split('.').pop() || '';
  return !file.dir && (previewKind(ext) !== 'document' || isEmbeddedDocument(ext));
}

export function useDiskPreview(files: Disk.StoreFile[]) {
  const [panel, setPanel] = useState<{ file: Disk.StoreFile; preview: boolean }>();
  useEffect(() => {
    setPanel(current => {
      if (!current) return current;
      const file = files.find(item => item.id === current.file.id);
      return file && { file, preview: current.preview && isPreviewDocument(file) };
    });
  }, [files]);

  return {
    panel,
    preview: (file: Disk.StoreFile) => setPanel({ file, preview: isPreviewDocument(file) }),
    showDetail: (file: Disk.StoreFile) => setPanel({ file, preview: false }),
    close: () => setPanel(undefined),
  };
}
