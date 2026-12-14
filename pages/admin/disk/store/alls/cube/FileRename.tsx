import { storeFileApi } from '@/services';
import type { Disk } from '@/types';
import { Fa, FaUtils } from '@fa/ui';
import { Input, type InputRef, message } from 'antd';
import { useEffect, useRef, useState } from 'react';
import { renameSelectionEnd } from './fileActions';

export interface RenameProps {
  editingId?: number;
  onRename: (id?: number) => void;
  onRenamed: () => void;
}

export default function FileRename({ file, onRename, onRenamed }: Omit<RenameProps, 'editingId'> & { file: Disk.StoreFile }) {
  const input = useRef<InputRef>(null);
  const finished = useRef(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      input.current?.focus();
      input.current?.input?.setSelectionRange(0, renameSelectionEnd(file));
    });
    return () => cancelAnimationFrame(frame);
  }, [file]);

  function retry() {
    if (!input.current) return;
    finished.current = false;
    setSaving(false);
    input.current.focus();
  }

  async function submit(value: string) {
    if (finished.current) return;
    finished.current = true;
    const name = value.trim();
    if (name === file.name) return onRename();
    if (!name || name === '.' || name === '..' || /[\\/]/.test(name)) {
      message.warning('请输入有效名称，不能包含路径分隔符');
      return retry();
    }
    setSaving(true);
    try {
      const res = await storeFileApi.update(file.id, { id: file.id, name });
      FaUtils.showResponse(res, '重命名');
      if (res?.status !== Fa.RES_CODE.OK) return retry();
    } catch {
      message.error('重命名失败，请重试');
      return retry();
    }
    if (input.current) onRenamed();
  }

  return (
    <Input ref={input} size="small" aria-label="重命名" defaultValue={file.name} readOnly={saving}
      onBlur={e => void submit(e.currentTarget.value)}
      onKeyDown={e => {
        e.stopPropagation();
        if (e.nativeEvent.isComposing || finished.current) return;
        if (e.key === 'Escape') {
          finished.current = true;
          onRename();
        } else if (e.key === 'Enter') {
          e.preventDefault();
          void submit(e.currentTarget.value);
        }
      }}
    />
  );
}
