import { createV2OwnerFilesApi } from "@/v2/shared/files";

/** Số tệp tối đa mỗi dòng sao kê, sổ quỹ (server cũng chặn tệp thứ 4). */
export const CASHFLOW_MANAGEMENT_MAX_FILES = 3;

/** Client đính kèm của một dòng tiền: list, upload, remove, download-url. */
export const cashflowManagementFilesApi = (id: string) =>
  createV2OwnerFilesApi(
    `/api/v2/cashflow-vouchers-management/${id}/attachments`,
  );
