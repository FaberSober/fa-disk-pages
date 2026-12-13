import { useState } from 'react';
import { Disk } from '@/types';
import { Checkbox, Empty, Modal } from 'antd';
import useKeyboardJs from 'react-use/lib/useKeyboardJs';
import { Item, ItemParams, Menu, useContextMenu } from 'react-contexify';
import { CheckOutlined, DeleteOutlined, EditOutlined } from '@ant-design/icons';
import { storeFileApi } from '@/services';
import { Fa, FaUtils } from "@fa/ui";
import { FileTypeIcon } from '@/components';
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

const MENU_ID = 'file-grid-menu';
/**
 * @author xu.pengfei
 * @date 2022/12/29 14:22
 */
export default function FileGrid({ dirId, files, total, selectedRowKeys, onSelectedChange, showHeader, onRefresh, onIntoDir }: FileGridProps) {
  const [isPressed1] = useKeyboardJs('win');
  const [isPressed2] = useKeyboardJs('shift');

  const [edit, setEdit] = useState<Disk.StoreFile>();
  const [open, setOpen] = useState<boolean>(false);

  function handleChangeAll() {
    if (selectedRowKeys.length === files.length) {
      onSelectedChange([]);
    } else {
      onSelectedChange(files.map((i) => i.id));
    }
  }

  function handleClickItem(item: Disk.StoreFile) {
    if (isPressed1 || isPressed2) {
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

  const { show } = useContextMenu({
    id: MENU_ID,
  });

  function handleContextMenu(event: any, props: Disk.StoreFile) {
    show({ event, props });
  }

  const handleItemClick = ({ id, props }: ItemParams) => {
    const item = props as Disk.StoreFile;
    switch (id) {
      case 'rename':
        setEdit(item);
        setOpen(true);
        break;
      case 'del':
        handleDelete(selectedRowKeys.includes(item.id) ? selectedRowKeys : [item.id]);
        break;
    }
  };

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
            <button
              key={i.id}
              type="button"
              className={`fa-disk-grid-item${sel ? ' is-selected' : ''}`}
              aria-pressed={sel}
              title={i.name}
              onClick={() => handleClickItem(i)}
              onKeyDown={(event) => { if (i.dir && event.key === 'Enter') { event.preventDefault(); onIntoDir(i.id); } }}
              onDoubleClick={() => {
                if (i.dir) onIntoDir(i.id);
              }}
              onContextMenu={(e) => handleContextMenu(e, i)}
            >
              {sel && <CheckOutlined className="fa-disk-grid-selected-icon" />}
              <FileTypeIcon name={i.name} directory={i.dir} />
              <span className="fa-disk-grid-item-name">{i.name}</span>
              <span className="fa-disk-grid-item-size">{i.dir ? `${i.size} 项` : FaUtils.sizeToHuman(i.size)}</span>
            </button>
          );
        })}
      </div>

      {/* context menu */}
      <Menu id={MENU_ID} className="fa-disk-grid-context-menu">
        {selectedRowKeys.length === 1 && (
          <Item id="rename" onClick={handleItemClick}>
            <EditOutlined style={{ width: 16 }} /> 重命名
          </Item>
        )}
        <Item id="del" onClick={handleItemClick}>
          <span style={{ color: 'var(--ant-color-error, #ff4d4f)' }}>
            <DeleteOutlined style={{ width: 16 }} /> 删除
          </span>
        </Item>
      </Menu>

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
