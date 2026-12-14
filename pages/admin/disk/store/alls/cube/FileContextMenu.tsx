import type { Disk } from '@/types';
import icons from '@features/fa-admin-pages/components/icons/mdi-common.json';
import { Icon } from '@iconify/react/offline';
import { Dropdown, type MenuProps } from 'antd';
import { type ReactElement, useEffect, useState } from 'react';
import { contextSelection } from './fileActions';
import { isPreviewDocument } from './useDiskPreview';

interface Props {
  children: ReactElement;
  files: Disk.StoreFile[];
  selected: number[];
  select: (keys: number[]) => void;
  view?: string;
  actions: Record<'create' | 'upload' | 'list' | 'kanban' | 'refresh' | 'zip' | 'tags' | 'move' | 'copy' | 'delete', () => void>;
  onOpenFile: (file: Disk.StoreFile) => void;
  onPreview: (file: Disk.StoreFile) => void;
  onDetail: (file: Disk.StoreFile) => void;
  onRename: (id: number) => void;
  onDownload: (file: Disk.StoreFile) => void;
}

export default function FileContextMenu({ children, files, selected, select, view, actions, onOpenFile,
  onPreview, onDetail, onRename, onDownload }: Props) {
  const [target, setTarget] = useState<Disk.StoreFile>();
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false);
    }
    document.addEventListener('keydown', closeOnEscape);
    return () => document.removeEventListener('keydown', closeOnEscape);
  }, [open]);

  useEffect(() => setOpen(false), [files]);

  const items: NonNullable<MenuProps['items']> = [];
  function add(key: string, label: string, icon: keyof typeof icons, run: () => void) {
    items.push({
      key, label, danger: key === 'delete',
      icon: <Icon icon={icons[icon]} width={16} />,
      onClick: () => { setOpen(false); run(); },
    });
  }
  const divider = () => items.push({ type: 'divider' });
  if (!target) {
    add('create', '新建目录', 'folder-plus', actions.create);
    add('upload', '上传文件', 'upload', actions.upload);
    divider();
    add('list', '列表视图', view === 'list' ? 'check' : 'format-list-bulleted', actions.list);
    add('kanban', '网格视图', view === 'kanban' ? 'check' : 'view-dashboard', actions.kanban);
    divider();
    add('refresh', '刷新', 'refresh', actions.refresh);
  } else {
    const single = selected.length === 1;
    if (single && target.dir) add('open', '打开文件夹', 'folder', () => onOpenFile(target));
    if (single && isPreviewDocument(target)) add('preview', '预览', 'eye', () => onPreview(target));
    if (single && !target.dir) add('download', '下载', 'download', () => onDownload(target));
    else add('zip', '打包下载', 'download', actions.zip);
    divider();
    if (single) add('rename', '重命名', 'pencil', () => onRename(target.id));
    add('tags', '设置标签', 'tag-multiple', actions.tags);
    add('move', '移动到', 'folder-move', actions.move);
    add('copy', '复制到', 'content-copy', actions.copy);
    if (single && !target.dir) {
      divider();
      add('detail', '文件详情', 'information-outline', () => onDetail(target));
    }
    divider();
    add('delete', '删除', 'delete', actions.delete);
  }

  return (
    <Dropdown trigger={['contextMenu']} open={open} onOpenChange={setOpen}
      menu={{ items, style: { minWidth: 168 } }}>
      <div className="fa-flex-1 fa-relative" style={{ minHeight: 0, display: 'flex', flexDirection: 'column' }}
        onScrollCapture={() => setOpen(false)}
        onContextMenuCapture={e => {
          const node = e.target as HTMLElement;
          if (!e.currentTarget.contains(node) || node.closest('input, textarea, thead, .ant-pagination, .fa-disk-grid-summary')) {
            e.stopPropagation();
            return;
          }
          // Ant Table 和网格共用记录 ID，整行任意单元格均可触发。
          const row = node.closest('[data-row-key]');
          const file = row ? files.find(f => String(f.id) === row.getAttribute('data-row-key')) : undefined;
          setTarget(file);
          select(contextSelection(selected, file));
        }}
      >
        {children}
      </div>
    </Dropdown>
  );
}
