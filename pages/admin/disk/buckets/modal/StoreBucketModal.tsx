import { PlusOutlined } from '@ant-design/icons';
import { type CommonModalProps, DragModal, Fa, FaUtils, TableActionButton, useApiLoading } from '@fa/ui';
import { storeBucketApi } from '@features/fa-disk-pages/services';
import { Disk } from '@features/fa-disk-pages/types';
import { menuIconValue } from '@features/fa-admin-pages/components/icons/RbacMenuIcon';
import FaIconPicker from '@features/fa-admin-pages/components/icons/FaIconPicker';
import { Button, Form, Input, InputNumber } from 'antd';
import { cloneElement, isValidElement, type MouseEventHandler, useState } from 'react';

import { BYTES_PER_GIB } from '@features/fa-disk-pages/bucketMetadata';

const MAX_QUOTA_GIB = Math.floor(Number.MAX_SAFE_INTEGER / BYTES_PER_GIB);

interface BucketFormValues {
  name: string;
  quotaGiB: number;
  iconConfig?: Disk.StoreBucket['iconConfig'];
}

/**
 * STORE-库实体新增、编辑弹框
 */
export default function StoreBucketModal({
  children,
  title,
  record,
  fetchFinish,
  addBtn,
  editBtn,
  onOpen,
  ...props
}: CommonModalProps<Disk.StoreBucket>) {
  const [form] = Form.useForm<BucketFormValues>();

  const [open, setOpen] = useState(false);

  /** 提交表单 */
  function onFinish({ name, quotaGiB, iconConfig }: BucketFormValues) {
    const keepLegacy = !record?.iconConfig && iconConfig?.type === 'builtin'
      && iconConfig.value === record?.icon && !iconConfig.color;
    const values = {
      id: record?.id,
      name,
      quotaBytes: Math.round(quotaGiB * BYTES_PER_GIB),
      icon: keepLegacy ? record?.icon : '',
      iconConfig: keepLegacy ? null : iconConfig ?? null,
    };
    storeBucketApi.saveOrUpdate(values).then((res) => {
      FaUtils.showResponse(res, '保存文件仓库信息');
      if (res?.status === Fa.RES_CODE.OK) {
        setOpen(false);
        fetchFinish?.();
      }
    });
  }

  function getInitialValues() {
    return {
      name: record?.name,
      quotaGiB: record?.quotaBytes == null ? 10 : record.quotaBytes / BYTES_PER_GIB,
      iconConfig: menuIconValue(record),
    };
  }

  function showModal() {
    setOpen(true);
    form.setFieldsValue(getInitialValues());
    if (onOpen) onOpen();
  }

  const loading = useApiLoading([storeBucketApi.getUrl('saveOrUpdate')]);
  return (
    <span>
      {isValidElement<{ onClick?: MouseEventHandler }>(children)
        ? cloneElement(children, {
            onClick: (event) => {
              children.props.onClick?.(event);
              if (!event.defaultPrevented) showModal();
            },
          })
        : children && <Button onClick={showModal}>{children}</Button>}
      {addBtn && (
        <Button icon={<PlusOutlined />} type="primary" onClick={showModal}>
          新建
        </Button>
      )}
      {editBtn && <TableActionButton onClick={showModal}>编辑</TableActionButton>}
      <DragModal
        title={title}
        open={open}
        onOk={() => form.submit()}
        confirmLoading={loading}
        onCancel={() => setOpen(false)}
        width={700}
        {...props}
      >
        <Form form={form} onFinish={onFinish}>
          <Form.Item name="name" label="库名称" rules={[{ required: true }]} {...FaUtils.formItemFullLayout}>
            <Input />
          </Form.Item>
          <Form.Item
            name="quotaGiB"
            label="存储配额"
            rules={[{ required: true, type: 'number', min: 1 / BYTES_PER_GIB, max: MAX_QUOTA_GIB }]}
            {...FaUtils.formItemFullLayout}
          >
            <InputNumber min={1 / BYTES_PER_GIB} max={MAX_QUOTA_GIB} suffix="GiB" />
          </Form.Item>
          <Form.Item name="iconConfig" label="仓库图标" {...FaUtils.formItemFullLayout}>
            <FaIconPicker />
          </Form.Item>
        </Form>
      </DragModal>
    </span>
  );
}
