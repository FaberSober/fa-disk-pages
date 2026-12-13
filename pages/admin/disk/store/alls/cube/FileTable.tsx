import React, { useContext, useState } from 'react';
import { Disk } from "@/types";
import { isNil, trim } from "lodash";
import { Drawer, Dropdown, Space, TableProps, Tag } from "antd";
import { BaseBizTable, Fa, FaHref, FaUtils, type FaberTable, TableTextCell } from "@fa/ui";
import { DownloadOutlined, EditOutlined, EllipsisOutlined } from "@ant-design/icons";
import { storeFileApi, storeFileTagApi } from "@/services";
import { FileTypeIcon } from "@/components";
import StoreDirModal from "../modal/StoreDirModal";
import FileSaveDetail from "./FileSaveDetail";
import { MenuLayoutContext } from "@features/fa-admin-pages/layout";


export interface FileTableProps extends Omit<TableProps<Disk.StoreFile>, 'columns'> {
  dirId: number;
  onRefresh: () => void;
  onIntoDir: (dirId:number) => void;
  showPath?: boolean;
}

/**
 * @author xu.pengfei
 * @date 2022/12/29 14:09
 */
export default function FileTable({ dirId, onRefresh, onIntoDir, showPath, ...props }: FileTableProps) {
  const {addTab} = useContext(MenuLayoutContext)
  const [viewItem, setViewItem] = useState<Disk.StoreFile>();


  function handleRemoveTagLink(linkId: number, event: React.MouseEvent<HTMLElement>) {
    event.preventDefault();
    storeFileTagApi.remove(linkId).then(res => {
      FaUtils.showResponse(res, '删除标签')
      if (res?.status === Fa.RES_CODE.OK) onRefresh()
    })
  }

  function handleViewFile(i: Disk.StoreFile) {
    if (!i.dir) {
      setViewItem(i)
    }
  }

  function handleDownload(i: Disk.StoreFile) {
    const tab = window.open("about:blank", "_blank");
    storeFileApi.createAccessResource(i.id).then(res => {
      if (res.data?.downloadUrl) {
        const url = new URL(res.data.downloadUrl, window.location.origin);
        if (tab) tab.location.href = url.toString();
        else window.location.href = url.toString();
      } else {
        tab?.close();
        FaUtils.showResponse(res, '下载文件');
      }
    }).catch(() => tab?.close());
  }

  function handleEdit(i: Disk.StoreFile) {
    addTab({
      key: `/admin/disk/doc/edit/${i.id}`,
      path: `/admin/disk/doc/edit/${i.id}`,
      name: `编辑-${i.name}`,
      type: 'inner', // iframe, inner-内部网页
      closeable: true,
    })
  }

  const columns: FaberTable.ColumnsProp<Disk.StoreFile>[] = [
    {
      dataIndex: 'name',
      title: '文件名',
      width: 260,
      sorter: true,
      render: (_, r: Disk.StoreFile) => {
        return (
          <div className="fa-flex-row-center fa-disk-table-file">
            <FileTypeIcon name={r.name} directory={r.dir} />
            <button
              type="button"
              className="fa-disk-list-item-name"
              onClick={() => r.dir ? onIntoDir(r.id) : handleViewFile(r)}
            >
              <TableTextCell value={r.name} />
              {showPath && <span className="fa-disk-list-item-path">{trim(r.fullPath).split(",").map(i => i.replaceAll('#', '')).join('/')}</span>}
            </button>
          </div>
        );
      },
    },
    {
      dataIndex: 'tags',
      title: '标签',
      width: 300,
      render: (_, record) => {
        if (isNil(record.tags)) return null;
        return (
          <div className="fa-flex-row-center">
            {record.tags.map(i => (
              <Tag
                key={i.id}
                color={i.color}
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
    {
      title: '操作',
      dataIndex: 'menu',
      tcType: 'menu',
      className: 'fa-system-list-operation',
      render: (_, r: Disk.StoreFile) => {
        const items = [
          {
            key: '1',
            label: (
              <StoreDirModal record={r} dirId={dirId} title="重命名" fetchFinish={onRefresh}>
                <FaHref icon={<EditOutlined/>} text="重命名"/>
              </StoreDirModal>
            ),
          },
          {
            key: '2',
            label: (
              <FaHref icon={<DownloadOutlined />} text="下载" onClick={() => handleDownload(r)}/>
            ),
          },
          // {
          //   key: '4',
          //   danger: true,
          //   label: '删除',
          // },
        ];
        const documentType = FaUtils.getDocumentTypeByExt(r.type); // 判断是office文档
        return (
          <Space>
            {documentType && <FaHref onClick={() => handleEdit(r)} icon={<EditOutlined />} text="编辑"/>}
            <Dropdown menu={{items}} trigger={['click']}>
              <FaHref icon={<EllipsisOutlined/>} text="更多"/>
            </Dropdown>
            {/*<AuthDelBtn handleDelete={() => handleDeleteItem(r)} />*/}
          </Space>
        )
      },
      width: 160,
      fixed: 'right',
    },
  ];

  return (
    <>
      <BaseBizTable
        biz="disk_store_file"
        refreshList={onRefresh}
        rowKey="id"
        columns={columns.map((column) => ({ ...column, tcChecked: true }))}
        className="fa-system-list-table"
        scrollbarPosition="bottom"
        showTopDiv={false}
        showTableColConfigBtn={false}
        size="small"
        {...props}
      />

      <Drawer title="查看文件详情" size={800} open={viewItem !== undefined} onClose={() => setViewItem(undefined)}>
        {viewItem && <FileSaveDetail id={viewItem.id} />}
      </Drawer>
    </>
  )
}
