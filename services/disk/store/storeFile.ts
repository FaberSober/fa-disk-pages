import { BaseTreeApi, Fa, type FilePreviewResource, getToken, getTnCorpId, getTnTenantId } from '@fa/ui';
import { GATE_APP } from '@/configs';
import { Disk } from '@/types';

/** ------------------------------------------ xx 操作接口 ------------------------------------------ */
class Api extends BaseTreeApi<Disk.StoreFile, number> {
  /** 根据已授权的网盘文件记录创建短时访问资源 */
  createAccessResource = (storeFileId: number): Promise<Fa.Ret<FilePreviewResource>> => this.post(`accessResource/${storeFileId}`, {});

  getPreviewResource = async (id: string, signal: AbortSignal, mode: 'local' | 'standalone' | 'embedded' = 'embedded'): Promise<FilePreviewResource> => {
    const context = () => JSON.stringify([getToken(), getTnCorpId(), getTnTenantId()]);
    const initial = context();
    const { data } = await this.post<FilePreviewResource>(`previewResource/${id}`, {}, {
      signal,
      headers: { hideErrorMsg: '1', 'X-Preview-Mode': mode },
    });
    if (signal.aborted || context() !== initial) throw new Error('登录或租户已切换，请重新打开文件');
    return data;
  };

  /** 批量下载 */
  downloadZip = (ids: number[]): Promise<undefined> => this.download('downloadZip', ids);

  /** 上传文件并创建网盘文件记录 */
  upload = (file: File, bucketId: number, parentId: number, callback?: (progressEvent: any) => void): Promise<Fa.Ret<Disk.StoreFile>> => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('bucketId', `${bucketId}`);
    formData.append('parentId', `${parentId}`);
    return this.postForm<Disk.StoreFile>('upload', formData, {
      timeout: -1,
      onUploadProgress: callback,
      headers: { hideErrorMsg: '1' },
    });
  };

  /** 移动到 */
  moveToDir = (fileIds: number[], toDirId: number): Promise<Fa.Ret<boolean>> => this.post('moveToDir', { fileIds, toDirId });

  /** 复制到 */
  copyToDir = (fileIds: number[], toDirId: number): Promise<Fa.Ret<boolean>> => this.post('copyToDir', { fileIds, toDirId });

  /** 打标签 */
  addTags = (fileIds: number[], tagIds: number[]): Promise<Fa.Ret<boolean>> => this.post('addTags', { fileIds, tagIds });

  /** 获取实体List */
  queryFile = (params: Fa.BasePageQuery<Disk.StoreFileQuery>): Promise<Fa.Ret<Disk.StoreFile[]>> => this.post('queryFile', params);

  /** 检索文件分页 */
  queryFilePage = (params: Fa.BasePageQuery<Disk.StoreFileQuery>): Promise<Fa.Ret<Fa.Page<Disk.StoreFile>>> => this.post('queryFilePage', params);

  /** 检索回收站文件分页 */
  queryTrashFilePage = (params: Fa.BasePageQuery<Disk.StoreFileQuery>): Promise<Fa.Ret<Fa.Page<Disk.StoreFile>>> => this.post('queryTrashFilePage', params);

  /** 恢复到原处 */
  putBack = (fileIds: number[]): Promise<Fa.Ret<boolean>> => this.post('putBack', fileIds);

  /** 恢复到 */
  putBackToDir = (fileIds: number[], toDirId: number): Promise<Fa.Ret<boolean>> => this.post('putBackToDir', { fileIds, toDirId });

  /** 更新备注 */
  updateInfo = (id: number, params: any): Promise<Fa.Ret> => this.post('updateInfo', { id, ...params });
}

export default new Api(GATE_APP.disk.store, 'file');
