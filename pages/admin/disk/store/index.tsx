import { Icon as MdiIcon } from '@iconify/react/offline';
import mdi from '@features/fa-admin-pages/components/icons/mdi-common.json';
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
  const usedBytes = bucket.size ?? 0;
  const quotaBytes = bucket.quotaBytes;
  const usagePercent = quotaBytes != null && quotaBytes > 0 ? (usedBytes / quotaBytes) * 100 : null;
  const usageLabel = usagePercent != null && usagePercent > 0 && usagePercent < 0.1
    ? '<0.1%'
    : usagePercent == null ? null : `${usagePercent.toLocaleString(undefined, { maximumFractionDigits: 1 })}%`;

  const items: MenuProps['items'] = [
    {
      label: '全部文件',
      key: 'all',
      icon: <MdiIcon icon={mdi["archive"]} fontSize={18} />,
    },
    {
      label: '最近文件',
      key: 'recent',
      icon: <MdiIcon icon={mdi["clock"]} fontSize={18} />,
    },
    {
      label: '文件标签',
      key: 'tags',
      icon: <MdiIcon icon={mdi["tag-multiple"]} fontSize={18} />,
    },
    {
      label: '回收站',
      key: 'recycle',
      icon: <MdiIcon icon={mdi["trash-can"]} fontSize={18} />,
    },
  ]

  return (
    <div className="fa-full-content fa-bg-white fa-flex-row">
      <aside className="fa-disk-store-nav" aria-label="文件导航">
        <BucketSelBtn/>
        <FaFlexRestLayout>
          <Menu items={items} selectedKeys={[activeKey]} onSelect={({key}) => setActiveKey(key)} style={{height: '100%'}} />
        </FaFlexRestLayout>
        <div className="fa-disk-store-footer">
          <div className="fa-disk-store-usage" title={FaUtils.sizeToHuman(usedBytes)}>
            <div className="fa-disk-store-usage-label">
              <span>已用空间</span>
              <strong>{usageLabel ?? FaUtils.sizeToHuman(usedBytes)}</strong>
            </div>
            {usagePercent != null && (
              <progress className="fa-disk-store-usage-progress" max={100} value={Math.min(usagePercent, 100)} aria-label="已用空间占配额比例" />
            )}
          </div>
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
