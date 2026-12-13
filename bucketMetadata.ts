export const DEFAULT_BUCKET_ICON = 'mdi:archive';
export const BYTES_PER_GIB = 1024 ** 3;

export function formatBucketQuota(quotaBytes: number): string {
  const quotaGiB = quotaBytes / BYTES_PER_GIB;
  return `${quotaGiB.toLocaleString(undefined, { maximumFractionDigits: 10 })} GiB`;
}
