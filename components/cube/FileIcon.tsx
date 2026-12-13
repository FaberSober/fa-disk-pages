import { FaUtils } from '@fa/ui';
import { Icon as MdiIcon } from '@iconify/react/offline';
import mdi from '@features/fa-admin-pages/components/icons/mdi-common.json';
import { CSSProperties, useEffect, useState } from 'react';
import { storeFileApi } from '@/services';
import { Disk } from '@/types';
import './FileIcon.scss';

export function FileTypeIcon({ name, directory }: { name: string; directory?: boolean }) {
  const extension = name.split('.').pop()?.toLowerCase() ?? '';
  const kind = directory ? 'folder'
    : FaUtils.isImg(extension) ? 'image'
    : /^(mp4|webm|mov|avi|mkv)$/.test(extension) ? 'video'
    : extension === 'pdf' ? 'pdf'
    : /^(docx?|xlsx?|pptx?)$/.test(extension) ? 'office'
    : /^(js|jsx|ts|tsx|html|css|json|py|java)$/.test(extension) ? 'code'
    : 'file';
  const icons = { folder: 'folder', image: 'image', video: 'filmstrip', pdf: 'file-pdf-box', office: 'file-document', code: 'code-tags', file: 'file-document' } as const;
  return <span aria-hidden="true" className={`fa-disk-file-type is-${kind}`}><MdiIcon icon={mdi[icons[kind]]} fontSize={18} /></span>;
}

export interface FileIconProps {
  file: Disk.StoreFile;
  width: number;
  style?: CSSProperties;
}

/**
 * @author xu.pengfei
 * @date 2022/12/29 13:58
 */
export default function FileIcon({ file, width = 20, style }: FileIconProps) {
  const [preview, setPreview] = useState<{ id: number; url: string }>();
  const previewUrl = preview?.id === file.id ? preview.url : undefined;
  const isImg = !file.dir && FaUtils.isImg(file.type);

  useEffect(() => {
    let active = true;
    if (isImg) {
      storeFileApi
        .createAccessResource(file.id)
        .then((res) => {
          if (active && res.data?.previewUrl) setPreview({ id: file.id, url: res.data.previewUrl });
        })
        .catch(() => undefined);
    }
    return () => {
      active = false;
    };
  }, [file.id, isImg]);

  const divStyle = {
    width,
    height: width,
    ...style,
  };

  if (file.dir) {
    return (
      <div style={divStyle}>
        <MdiIcon icon={mdi["folder"]} fontSize={18} style={{ width, height: width }} />
      </div>
    );
  }

  if (isImg && previewUrl) {
    return (
      <div className="fa-flex-row fa-flex-center" style={divStyle}>
        <img src={previewUrl} style={{ maxWidth: width, maxHeight: width }} alt={file.name} />
      </div>
    );
  }

  return (
    <div style={divStyle}>
      <MdiIcon icon={mdi["file-document"]} fontSize={18} style={{ width, height: width }} />
    </div>
  );
}
