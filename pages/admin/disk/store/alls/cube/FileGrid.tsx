import type { MouseEvent } from 'react';
import type { Disk } from '@/types';
import { Checkbox, Empty } from 'antd';
import { CheckOutlined } from '@ant-design/icons';
import { FaUtils } from '@fa/ui';
import { FileTypeIcon } from '@/components';
import { isPreviewDocument } from './useDiskPreview';
import FileRename, { type RenameProps } from './FileRename';

export interface FileGridProps extends RenameProps {
  preview: (file: Disk.StoreFile) => void;
  files: Disk.StoreFile[];
  total?: number;
  selectedRowKeys: number[]; // 选中的ids
  onSelectedChange: (rowKeys: number[]) => void;
  showHeader: boolean;
  onIntoDir: (dirId: number) => void;
}

/**
 * @author xu.pengfei
 * @date 2022/12/29 14:22
 */
export default function FileGrid({ editingId, onRename, onRenamed, preview, files, total, selectedRowKeys, onSelectedChange, showHeader, onIntoDir }: FileGridProps) {
  function handleChangeAll() {
    if (selectedRowKeys.length === files.length) {
      onSelectedChange([]);
    } else {
      onSelectedChange(files.map((i) => i.id));
    }
  }

  function handleClickItem(event: MouseEvent, item: Disk.StoreFile) {
    if (event.metaKey || event.ctrlKey || event.shiftKey) {
      if (selectedRowKeys.indexOf(item.id) > -1) {
        onSelectedChange(selectedRowKeys.filter((i) => i !== item.id));
      } else {
        onSelectedChange([...selectedRowKeys, item.id]);
      }
    } else {
      onSelectedChange([item.id]);
    }
  }

  return (
    <div>
      {showHeader && (
        <div className="fa-disk-grid-summary fa-flex-row-center fa-border-b fa-bg-grey">
          <Checkbox
            checked={files.length > 0 && selectedRowKeys.length === files.length}
            onChange={() => handleChangeAll()}
            style={{ marginLeft: 8 }}
          >
            <div style={{ marginLeft: 6 }}>
              {`共 ${total ?? files.length} 个条目`}
            </div>
          </Checkbox>
        </div>
      )}
      {!files.length && <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂无文件" />}
      <div className="fa-disk-file-grid">
        {files.map((i) => {
          const sel = selectedRowKeys.indexOf(i.id) > -1;
          if (editingId === i.id) {
            return (
              <div key={i.id} data-row-key={i.id} className="fa-disk-grid-item is-selected">
                <FileTypeIcon name={i.name} directory={i.dir} />
                <FileRename file={i} onRename={onRename} onRenamed={onRenamed} />
                <span className="fa-disk-grid-item-size">{i.dir ? `${i.size} 项` : FaUtils.sizeToHuman(i.size)}</span>
              </div>
            );
          }
          return (
            <button
              key={i.id}
              data-row-key={i.id}
              type="button"
              className={`fa-disk-grid-item${sel ? ' is-selected' : ''}`}
              aria-pressed={sel}
              title={i.name}
              onClick={(event) => handleClickItem(event, i)}
              onKeyDown={(event) => { if (i.dir && event.key === 'Enter') { event.preventDefault(); onIntoDir(i.id); } }}
              onDoubleClick={() => {
                if (i.dir) onIntoDir(i.id);
                else if (isPreviewDocument(i)) preview(i);
              }}
            >
              {sel && <CheckOutlined className="fa-disk-grid-selected-icon" />}
              <FileTypeIcon name={i.name} directory={i.dir} />
              <span className="fa-disk-grid-item-name">{i.name}</span>
              <span className="fa-disk-grid-item-size">{i.dir ? `${i.size} 项` : FaUtils.sizeToHuman(i.size)}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
