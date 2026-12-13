import { CheckCircleFilled, DownOutlined, HolderOutlined, UpOutlined, UploadOutlined } from '@ant-design/icons';
import { FaUtils } from '@fa/ui';
import DiskContext from '@features/fa-disk-pages/layout/disk/context/DiskContext';
import { FileTypeIcon } from '@/components';
import { Button, Empty, Progress } from 'antd';
import { type PointerEvent, useContext, useEffect, useRef, useState } from 'react';
import './UploadFilePanel.scss';

const edge = 12;

function clampPosition(x: number, y: number, panel: HTMLElement) {
  return {
    x: Math.max(edge, Math.min(x, window.innerWidth - panel.offsetWidth - edge)),
    y: Math.max(edge, Math.min(y, window.innerHeight - panel.offsetHeight - edge)),
  };
}

export default function UploadFilePanel() {
  const { uploadFiles, clearCompletedUploads } = useContext(DiskContext);
  const [expand, setExpand] = useState(true);
  const [position, setPosition] = useState<{ x: number; y: number }>();
  const panelRef = useRef<HTMLElement>(null);
  const drag = useRef<{ id: number; x: number; y: number }>();
  const hasPosition = position !== undefined;
  const uploadingCount = uploadFiles.filter(({ status }) => status === 'uploading').length;
  const completedCount = uploadFiles.filter(({ status }) => status === 'success').length;

  useEffect(() => {
    const panel = panelRef.current;
    if (!panel || !hasPosition) return;
    function keepInViewport() {
      setPosition((current) => current && panel ? clampPosition(current.x, current.y, panel) : current);
    }
    const observer = new ResizeObserver(keepInViewport);
    observer.observe(panel);
    window.addEventListener('resize', keepInViewport);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', keepInViewport);
    };
  }, [hasPosition]);

  function startDrag(event: PointerEvent<HTMLElement>) {
    if (event.button !== 0 || !event.isPrimary || (event.target as HTMLElement).closest('button')) return;
    const rect = panelRef.current?.getBoundingClientRect();
    if (!rect) return;
    drag.current = { id: event.pointerId, x: event.clientX - rect.left, y: event.clientY - rect.top };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function movePanel(event: PointerEvent<HTMLElement>) {
    const start = drag.current;
    const panel = panelRef.current;
    if (!start || start.id !== event.pointerId || !panel) return;
    setPosition(clampPosition(event.clientX - start.x, event.clientY - start.y, panel));
  }

  function stopDrag(event: PointerEvent<HTMLElement>) {
    if (drag.current?.id === event.pointerId) drag.current = undefined;
  }

  return (
    <section
      ref={panelRef}
      aria-label="上传文件列表"
      className={`fa-disk-upload-file-panel${expand ? '' : ' fa-disk-upload-file-panel--collapsed'}`}
      style={position && { left: position.x, top: position.y, right: 'auto', bottom: 'auto' }}
    >
      <header
        className="fa-disk-upload-file-panel-title"
        onPointerDown={startDrag}
        onPointerMove={movePanel}
        onLostPointerCapture={stopDrag}
      >
        <HolderOutlined className="drag-grip" />
        <UploadOutlined />
        <strong>上传文件列表{uploadFiles.length > 0 && <span className="upload-count">（{uploadFiles.length}）</span>}</strong>
        {uploadingCount > 0 && <span className="upload-count">{uploadingCount} 项上传中</span>}
        {completedCount > 0 && (
          <Button type="text" size="small" onClick={clearCompletedUploads}>清除已完成</Button>
        )}
        <Button
          type="text"
          size="small"
          className="expand-button"
          icon={expand ? <DownOutlined /> : <UpOutlined />}
          aria-label={expand ? '收起上传列表' : '展开上传列表'}
          aria-expanded={expand}
          onClick={() => setExpand((value) => !value)}
        />
      </header>

      {expand && (
        <>
        <div className="fa-disk-upload-file-panel-content">
          {uploadFiles.length === 0 && <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂无上传任务" />}
          {uploadFiles.map((file) => (
            <div key={file.id} className={`fa-disk-upload-file-panel-item is-${file.status}`}>
              <FileTypeIcon name={file.fileName} />
              <div className="upload-info">
                <div className="upload-name" title={file.fileName}>{file.fileName}</div>
                <div className="upload-size">{file.status !== 'success' && `${FaUtils.sizeToHuman(file.loaded)} / `}{FaUtils.sizeToHuman(file.total)}</div>
              </div>
              <div className={`upload-status is-${file.status}`}>
                {file.status === 'success' ? <><CheckCircleFilled /> 完成</> : file.status === 'error' ? file.error || '上传失败' : `${Math.round(file.progress * 100)}%`}
              </div>
              {file.status === 'uploading' && <Progress
                className="upload-progress"
                type="line"
                percent={FaUtils.tryToFixed(file.progress * 100, 0)}
                status="active"
                size="small"
                showInfo={false}
              />}
            </div>
          ))}
        </div>
        {uploadFiles.length > 0 && (
          <footer className="fa-disk-upload-file-panel-footer">
            <span>已完成 {completedCount} / {uploadFiles.length} 项</span>
            <span>{FaUtils.sizeToHuman(uploadFiles.reduce((total, file) => total + file.total, 0))}</span>
          </footer>
        )}
        </>
      )}
    </section>
  );
}
