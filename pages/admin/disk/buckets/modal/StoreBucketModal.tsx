import { PlusOutlined } from '@ant-design/icons';
import { type CommonModalProps, DragModal, Fa, FaUtils, TableActionButton, useApiLoading } from '@fa/ui';
import { storeBucketApi } from '@features/fa-disk-pages/services';
import { Disk } from '@features/fa-disk-pages/types';
import { Button, Form, Input } from 'antd';
import { get } from 'lodash';
import { cloneElement, isValidElement, type MouseEventHandler, useState } from 'react';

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
  const [form] = Form.useForm();

  const [open, setOpen] = useState(false);

  /** 提交表单 */
  function onFinish(fieldsValue: any) {
    const values = {
      ...record,
      ...fieldsValue,
      // birthday: getDateStr000(fieldsValue.birthday),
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
      name: get(record, 'name'),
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
        </Form>
      </DragModal>
    </span>
  );
}
