import type { Disk } from '@/types';

export function contextSelection(selected: number[], file?: Pick<Disk.StoreFile, 'id'>) {
  if (!file) return [];
  return selected.includes(file.id) ? selected : [file.id];
}

export function renameSelectionEnd({ name, dir }: Pick<Disk.StoreFile, 'name' | 'dir'>) {
  const dot = name.lastIndexOf('.');
  return !dir && dot > 0 && dot < name.length - 1 ? dot : name.length;
}
