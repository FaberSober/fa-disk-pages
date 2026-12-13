import { PlusOutlined } from '@ant-design/icons';
import { AuthDelBtn, BizUserSelect, CompactListTable, CompactSystemList, Fa, FaEnums, FaUtils, type SelectedUser, useApiLoading, useDelete } from '@fa/ui';
import { Button } from 'antd';
import { useEffect, useState } from 'react';
import { storeBucketUserApi } from '@/services';
import type { Disk } from '@/types';

export interface BucketUserListProps {
  bucketId: number;
}

/**
 * @author xu.pengfei
 * @date 2022/12/28 11:08
 */
export default function BucketUserList({ bucketId }: BucketUserListProps) {
  const [array, setArray] = useState<Disk.StoreBucketUser[]>([]);
  const [ids, setIds] = useState<SelectedUser[]>([]);

  useEffect(() => {
    refreshList();
  }, [bucketId]);

  function refreshList() {
    storeBucketUserApi.list({ query: { bucketId } }).then((res) => {
      setArray(res.data);
      setIds(res.data.map((i) => ({ id: i.userId, allowRemove: i.type !== FaEnums.StoreBucketUserTypeEnum.CREATOR })));
    });
  }

  const [handleDelete] = useDelete<number>(storeBucketUserApi.remove, refreshList, '库人员');

  function handleChangeUsers(users: SelectedUser[], callback: () => void, error?: () => void) {
    const params = users.map((i) => ({ userId: i.id, bucketId }));
    storeBucketUserApi
      .updateBucketUser(params)
      .then((res) => {
        FaUtils.showResponse(res, '更新库人员');
        if (res?.status === Fa.RES_CODE.OK) {
          callback();
          refreshList();
        } else {
          error?.();
        }
      })
      .catch(() => error?.());
  }

  const loading = useApiLoading([storeBucketUserApi.getUrl('list')]);
  return (
    <CompactSystemList
      embedded
      aria-label="文件仓库用户"
      toolbar={
        <BizUserSelect selectedUsers={ids} onChange={handleChangeUsers}>
          <Button icon={<PlusOutlined />} type="primary">
            新增用户
          </Button>
        </BizUserSelect>
      }
    >
      <div style={{ flex: 1, minHeight: 0, overflow: 'auto' }}>
        <CompactListTable
          rowKey="id"
          columns={[
            { dataIndex: ['user', 'username'], title: '账户' },
            { dataIndex: ['user', 'name'], title: '名称' },
            { dataIndex: 'crtTime', title: '创建时间', width: 184, className: 'fa-system-list-number' },
            {
              title: '操作',
              dataIndex: 'menu',
              render: (_, r) => r.type !== FaEnums.StoreBucketUserTypeEnum.CREATOR && (
                <AuthDelBtn showIcon={false} handleDelete={() => handleDelete(r.id)} />
              ),
              width: 80,
              fixed: 'right',
            },
          ]}
          dataSource={array}
          loading={loading}
          pagination={false}
        />
      </div>
    </CompactSystemList>
  );
}
