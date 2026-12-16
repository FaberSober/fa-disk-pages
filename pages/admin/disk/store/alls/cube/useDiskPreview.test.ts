import { describe, expect, it } from 'vitest';
import { isPreviewDocument } from './useDiskPreview';

describe('网盘预览入口', () => {
  it.each(['PDF', '.doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'csv', 'tsv', 'zip', 'jpg', 'md'])('未申请会话时可打开 %s', (type) => {
    expect(isPreviewDocument({ name: '附件', type, dir: false })).toBe(true);
  });

  it('从文件名识别缺失的扩展名，排除目录和未知格式', () => {
    for (const type of ['', 'application/pdf']) {
      expect(isPreviewDocument({ name: '附件.PDF', type, dir: false })).toBe(true);
    }
    expect(isPreviewDocument({ name: '目录.pdf', type: 'pdf', dir: true })).toBe(false);
    expect(isPreviewDocument({ name: '附件.bin', type: 'bin', dir: false })).toBe(false);
  });
});
