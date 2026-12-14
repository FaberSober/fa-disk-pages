import { type MouseEvent, useState } from 'react';
import { Disk } from '@/types';
import { Checkbox, Dropdown, Empty, Modal } from 'antd';
import { CheckOutlined, DeleteOutlined, EditOutlined } from '@ant-design/icons';
import { storeFileApi } from '@/services';
import { Fa, FaUtils } from "@fa/ui";
import { FileTypeIcon } from '@/components';
import { isPreviewDocument, useDiskPreview } from './useDiskPreview';
import StoreDirModal from '../modal/StoreDirModal';


export interface FileGridProps {
  dirId: number;
  files: Disk.StoreFile[];
  total?: number;
  selectedRowKeys: number[]; // 选中的ids
  onSelectedChange: (rowKeys: number[]) => void;
  showHeader: boolean;
  onRefresh: () => void;
  onIntoDir: (dirId: number) => void;
}

/**
 * @author xu.pengfei
 * @date 2022/12/29 14:22
 */
export default function FileGrid({ dirId, files, total, selectedRowKeys, onSelectedChange, showHeader, onRefresh, onIntoDir }: FileGridProps) {
  const preview = useDiskPreview();

  const [edit, setEdit] = useState<Disk.StoreFile>();
  const [open, setOpen] = useState<boolean>(false);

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

  function handleDelete(fileIds: number[]) {
    if (fileIds.length === 0) return;

    Modal.confirm({
      title: '删除',
      content: fileIds.length === 1 ? '确认删除该条数据？' : `确认删除勾选中的 ${fileIds.length} 条数据？`,
      okText: '删除',
      okType: 'danger',
      onOk: async (close) => {
        storeFileApi.removeBatchByIds(fileIds).then((res) => {
          FaUtils.showResponse(res, '删除');
          if (res?.status === Fa.RES_CODE.OK) {
            onRefresh();
            close();
          }
        });
      },
    });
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
          return (
            <Dropdown
              key={i.id}
              trigger={['contextMenu']}
              menu={{
                items: [
                  isPreviewDocument(i) ? { key: 'preview', label: '预览' } : null,
                  selectedRowKeys.length === 1 ? { key: 'rename', icon: <EditOutlined />, label: '重命名' } : null,
                  { key: 'del', icon: <DeleteOutlined />, label: '删除', danger: true },
                ],
                onClick: ({ key }) => {
                  if (key === 'preview') {
                    preview(i);
                  } else if (key === 'rename') {
                    setEdit(i);
                    setOpen(true);
                  } else if (key === 'del') {
                    handleDelete(sel ? selectedRowKeys : [i.id]);
                  }
                },
              }}
            >
              <button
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
            </Dropdown>
          );
        })}
      </div>

      {/* rename */}
      {open && (
        <StoreDirModal
          record={edit}
          dirId={dirId}
          title="重命名"
          fetchFinish={() => {
            onRefresh();
            setOpen(false);
          }}
          open={open}
          onCancel={() => setOpen(false)}
        />
      )}
    </div>
  );
}
