import { Segmented } from 'antd';
import { AppstoreOutlined, BarsOutlined } from '@ant-design/icons';

export interface ViewTypeToggleProps {
  value?: string;
  onChange?: (v: any) => void;
}

/**
 * @author xu.pengfei
 * @date 2022/12/31 17:52
 */
export default function ViewTypeToggle({ value, onChange }: ViewTypeToggleProps) {
  return (
    <Segmented
      aria-label="文件显示方式"
      value={value}
      onChange={onChange}
      options={[
        {
          value: 'list',
          label: '列表',
          icon: <BarsOutlined />,
        },
        {
          value: 'kanban',
          label: '网格',
          icon: <AppstoreOutlined />,
        },
      ]}
    />
  );
}
