import FaIconPro from '@features/fa-admin-pages/components/icons/FaIconPro';
import { BucketSelBtn, DiskContext } from "@/layout";
import { FaFlexRestLayout, FaUtils } from "@fa/ui";
import { Menu, MenuProps } from "antd";
import { useContext, useState } from 'react';
import All from './alls';
import Recent from './recent';
import Recycle from './recycle';
import Tags from "./tags";
import './index.scss';


/**
 * @author xu.pengfei
 * @date 2022/12/27 11:11
 */
export default function index() {
  const [activeKey, setActiveKey] = useState<string>("all");
  const { bucket } = useContext(DiskContext);

  const items: MenuProps['items'] = [
    {
      label: '全部文件',
      key: 'all',
      icon: <FaIconPro icon="fa-solid fa-box-archive" />,
    },
    {
      label: '最近文件',
      key: 'recent',
      icon: <FaIconPro icon="fa-solid fa-clock" />,
    },
    {
      label: '文件标签',
      key: 'tags',
      icon: <FaIconPro icon="fa-solid fa-tags" />,
    },
    {
      label: '回收站',
      key: 'recycle',
      icon: <FaIconPro icon="fa-solid fa-trash-can" />,
    },
  ]

  return (
    <div className="fa-full-content fa-bg-white fa-flex-row">
      <aside className="fa-disk-store-nav" aria-label="文件导航">
        <BucketSelBtn/>
        <FaFlexRestLayout>
          <Menu items={items} selectedKeys={[activeKey]} onSelect={({key}) => setActiveKey(key)} style={{height: '100%'}} />
        </FaFlexRestLayout>
        <div className="fa-disk-store-usage">
          <span>已用空间</span>
          <strong>{FaUtils.sizeToHuman(bucket.size ?? 0)}</strong>
        </div>
      </aside>

      <FaFlexRestLayout>
        {activeKey === 'all'      && <All />}
        {activeKey === 'recent'   && <Recent />}
        {activeKey === 'tags'     && <Tags />}
        {activeKey === 'recycle'  && <Recycle />}
      </FaFlexRestLayout>
    </div>
  )
}
