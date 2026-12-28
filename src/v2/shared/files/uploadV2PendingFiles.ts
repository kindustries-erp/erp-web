import type { V2OwnerFilesApi } from "./v2FilesApi";

/** Tải tệp chờ lên chứng từ vừa tạo. Trả `false` khi lỗi (chứng từ vẫn đã lưu). */
export async function uploadV2PendingFiles(
  api: V2OwnerFilesApi,
  files: File[],
): Promise<boolean> {
  if (!files.length) return true;
  try {
    await api.upload(files);
    return true;
  } catch {
    return false;
  }
}
