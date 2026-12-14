import { describe, expect, it } from 'vitest';
import { contextSelection, renameSelectionEnd } from './fileActions';

describe('网盘右键操作范围', () => {
  it('右键未选中的文件只操作该文件', () => {
    expect(contextSelection([], { id: 3 })).toEqual([3]);
    expect(contextSelection([1, 2], { id: 3 })).toEqual([3]);
  });

  it('右键选中项保持多选，空白处清空选择', () => {
    expect(contextSelection([1, 2], { id: 2 })).toEqual([1, 2]);
    expect(contextSelection([1, 2])).toEqual([]);
  });
});

describe('原位重命名', () => {
  it.each([
    ['lake.json', false, 'lake'],
    ['压缩包.tar.gz', false, '压缩包.tar'],
    ['.env', false, '.env'],
    ['README', false, 'README'],
    ['目录.2026', true, '目录.2026'],
  ] as const)('%s 初始选择 %s', (name, dir, expected) => {
    expect(name.slice(0, renameSelectionEnd({ name, dir }))).toBe(expected);
  });
});
