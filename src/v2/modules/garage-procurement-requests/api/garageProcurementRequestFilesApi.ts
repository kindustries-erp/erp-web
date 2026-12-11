import { createV2OwnerFilesApi } from "@/v2/shared/files";
import type { ProcurementDrawerAttachments } from "@/v2/core/procurement";

/** Số tệp tối đa mỗi đề nghị mua garage (server cũng chặn tệp thứ 6). */
export const GARAGE_PR_MAX_FILES = 5;

export const garageProcurementRequestFilesPath = (id: string) =>
  `/api/v2/procurement-requests-garage/${id}/attachments`;

/** Client đính kèm của một đề nghị: list, upload, remove, download-url. */
export const garageProcurementRequestFilesApi = (id: string) =>
  createV2OwnerFilesApi(garageProcurementRequestFilesPath(id));

/** Cấu hình đính kèm truyền vào drawer đề nghị mua (core không biết đường dẫn garage). */
export const garageProcurementRequestAttachments: ProcurementDrawerAttachments =
  {
    api: garageProcurementRequestFilesApi,
    maxFiles: GARAGE_PR_MAX_FILES,
    categories: ["KHAC", "HOP_DONG", "HOA_DON", "BANG_KE"],
  };
