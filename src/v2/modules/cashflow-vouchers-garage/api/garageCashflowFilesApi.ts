import { createV2OwnerFilesApi } from "@/v2/shared/files";

/** Số tệp tối đa mỗi phiếu thu chi garage (server cũng chặn tệp thứ 4). */
export const GARAGE_CASHFLOW_MAX_FILES = 3;

export const garageCashflowFilesPath = (id: string) =>
  `/api/v2/cashflow-vouchers-garage/${id}/attachments`;

/** Client đính kèm của một phiếu: list, upload, remove, download-url. */
export const garageCashflowFilesApi = (id: string) =>
  createV2OwnerFilesApi(garageCashflowFilesPath(id));

/** Tải tệp chờ lên phiếu vừa tạo. Trả `false` khi lỗi (phiếu vẫn đã lưu). */
export async function uploadGarageCashflowPendingFiles(
  id: string,
  files: File[],
): Promise<boolean> {
  if (!files.length) return true;
  try {
    await garageCashflowFilesApi(id).upload(files);
    return true;
  } catch {
    return false;
  }
}
