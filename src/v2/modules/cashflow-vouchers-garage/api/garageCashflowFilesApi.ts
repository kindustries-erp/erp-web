import { createV2OwnerFilesApi, uploadV2PendingFiles } from "@/v2/shared/files";

/** Số tệp tối đa mỗi phiếu thu chi garage (server cũng chặn tệp thứ 4). */
export const GARAGE_CASHFLOW_MAX_FILES = 3;

export const garageCashflowFilesPath = (id: string) =>
  `/api/v2/cashflow-garage/vouchers/${id}/attachments`;

/** Client đính kèm của một phiếu: list, upload, remove, download-url. */
export const garageCashflowFilesApi = (id: string) =>
  createV2OwnerFilesApi(garageCashflowFilesPath(id));

/** Tải tệp chờ lên phiếu vừa tạo. Trả `false` khi lỗi (phiếu vẫn đã lưu). */
export const uploadGarageCashflowPendingFiles = (id: string, files: File[]) =>
  uploadV2PendingFiles(garageCashflowFilesApi(id), files);
