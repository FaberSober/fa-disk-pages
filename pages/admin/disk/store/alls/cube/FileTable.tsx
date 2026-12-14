import type React from 'react';
import { Disk } from "@/types";
import { isNil, trim } from "lodash";
import { TableProps, Tag } from "antd";
import { BaseBizTable, Fa, FaUtils, type FaberTable, TableTextCell } from "@fa/ui";
import { storeFileTagApi } from "@/services";
import { FileTypeIcon } from "@/components";
import FileRename, { type RenameProps } from './FileRename';


const selectionWidth = 38;

export interface FileTableProps extends RenameProps, Omit<TableProps<Disk.StoreFile>, 'columns'> {
  previewListWidth?: number;
  preview: (file: Disk.StoreFile) => void;
  onRefresh: () => void;
  onIntoDir: (dirId:number) => void;
  showPath?: boolean;
}

/**
 * @author xu.pengfei
 * @date 2022/12/29 14:09
 */
export default function FileTable({ previewListWidth, editingId, onRename, onRenamed, preview, onRefresh, onIntoDir, showPath, ...props }: FileTableProps) {
  function handleRemoveTagLink(linkId: number, event: React.MouseEvent<HTMLElement>) {
    event.preventDefault();
    storeFileTagApi.remove(linkId).then(res => {
      FaUtils.showResponse(res, '删除标签')
      if (res?.status === Fa.RES_CODE.OK) onRefresh()
    })
  }

  const split = previewListWidth !== undefined;
  const width = previewListWidth ?? Infinity;
  const columns: FaberTable.ColumnsProp<Disk.StoreFile>[] = [
    {
      dataIndex: 'name',
      title: '文件名',
      // 文件名列吸收剩余空间，避免表格拉伸复选框列。
      sorter: true,
      render: (_, r: Disk.StoreFile) => {
        const icon = <FileTypeIcon name={r.name} directory={r.dir} />;
        if (editingId === r.id) {
          return (
            <div className="fa-flex-row-center fa-disk-table-file">
              {icon}
              <FileRename file={r} onRename={onRename} onRenamed={onRenamed} />
            </div>
          );
        }
        return (
          <button
            type="button"
            className="fa-flex-row-center fa-disk-table-file fa-disk-list-item-name"
            onClick={() => r.dir ? onIntoDir(r.id) : preview(r)}
          >
            {icon}
            <span style={{ flex: 1, minWidth: 0 }}>
              <TableTextCell value={r.name} />
              {showPath && <span className="fa-disk-list-item-path">{trim(r.fullPath).split(",").map(i => i.replaceAll('#', '')).join('/')}</span>}
            </span>
          </button>
        );
      },
    },
    {
      dataIndex: 'tags',
      title: '标签',
      width: split ? Math.min(300, Math.floor(width * 0.24)) : 300,
      render: (_, record) => {
        if (isNil(record.tags)) return null;
        return (
          <div className="fa-flex-row-center" style={split ? { flexWrap: 'wrap', overflowWrap: 'anywhere' } : undefined}>
            {record.tags.map(i => (
              <Tag
                key={i.id}
                className="fa-disk-file-tag"
                style={{ '--fa-disk-tag-color': i.color, ...(split && { maxWidth: '100%', whiteSpace: 'normal' }) } as React.CSSProperties}
                closable
                onClose={(event) => handleRemoveTagLink(i.id, event)}
              >{i.name}</Tag>
            ))}
          </div>
        );
      },
    },
    {
      dataIndex: 'size',
      title: '大小',
      width: 100,
      sorter: true,
      render: (_, record) => {
        if (record.dir) {
          return `${record.size}项`
        }
        return FaUtils.sizeToHuman(record.size);
      },
    },
    {dataIndex: 'crtName', title: '创建者', width: 100},
    {
      dataIndex: 'crtTime',
      title: '更新时间',
      width: 160,
      sorter: true,
    },
  ];

  const visibleColumns = columns.filter(({ dataIndex }) => {
    if (dataIndex === 'crtName') return width >= 820;
    if (dataIndex === 'crtTime') return width >= 680;
    if (dataIndex === 'tags') return width >= 480;
    if (dataIndex === 'size') return width >= 300;
    return true;
  });

  return (
    <BaseBizTable
      biz="disk_store_file"
      refreshList={onRefresh}
      rowKey="id"
      columns={visibleColumns.map((column) => ({ ...column, tcChecked: true }))}
      className="fa-system-list-table"
      scrollbarPosition="bottom"
      showTopDiv={false}
      showTableColConfigBtn={false}
      size="small"
      {...props}
      scroll={{ ...props.scroll, x: split ? '100%' : selectionWidth + columns.reduce((sum, col) => sum + (Number(col.width) || 260), 0) }}
      pagination={width < 560 && props.pagination ? { ...props.pagination, simple: true, showQuickJumper: false, showSizeChanger: false, showTotal: undefined } : props.pagination}
      rowSelection={props.rowSelection && { ...props.rowSelection, columnWidth: selectionWidth }}
    />
  )
}
