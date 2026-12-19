import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import { CASHFLOW_MANAGEMENT_BASE } from "./cashflowManagementApi";
import type { V2PaginatedResponse } from "@/v2/shared/types/v2-pagination";
import type {
  CashflowImportBatch,
  CashflowImportPreview,
  CashflowImportTarget,
  CashflowStatementGapReport,
} from "./dtos/cashflowImport.dto";
import type {
  CashflowImportInput,
  CashflowImportResult,
  CashflowRollbackResult,
} from "./dtos/cashflowManagement.dto";

/** Tối đa số file mỗi lần import (khớp API). */
export const CASHFLOW_IMPORT_MAX_FILES = 5;

/**
 * Dựng multipart: field `files` lặp theo từng file, kèm tài khoản/sổ quỹ và chi nhánh. Không gửi `sourceType`:
 * API import suy nguồn từ `bankAccountId`/`cashBookId` và từ chối field lạ (400).
 */
export const buildCashflowImportForm = (input: CashflowImportInput) => {
  const form = new FormData();
  input.files.forEach((f) => form.append("files", f, f.name));
  if (input.bankAccountId) form.append("bankAccountId", input.bankAccountId);
  if (input.cashBookId) form.append("cashBookId", input.cashBookId);
  if (input.branchId) form.append("branchId", input.branchId);
  if (input.skipKeys?.length) {
    form.append("skipKeys", JSON.stringify(input.skipKeys));
  }
  return form;
};

// v2HttpClient mặc định JSON: thiếu header này axios biến FormData thành JSON.
const MULTIPART = { headers: { "Content-Type": "multipart/form-data" } };

const targetParams = ({ sourceType, accountId }: CashflowImportTarget) =>
  sourceType === "BANK"
    ? { bankAccountId: accountId }
    : { cashBookId: accountId };

export const cashflowImportApi = {
  /** Kiểm tra file, không ghi DB. */
  previewImport: async (input: CashflowImportInput) =>
    (
      await v2HttpClient.post<CashflowImportPreview>(
        `${CASHFLOW_MANAGEMENT_BASE}/import/preview`,
        buildCashflowImportForm(input),
        MULTIPART,
      )
    ).data,
  downloadTemplate: async (target: CashflowImportTarget) =>
    (
      await v2HttpClient.get<Blob>(
        `${CASHFLOW_MANAGEMENT_BASE}/import/template`,
        { params: targetParams(target), responseType: "blob" },
      )
    ).data,
  findGaps: async (target: CashflowImportTarget) =>
    (
      await v2HttpClient.get<CashflowStatementGapReport>(
        `${CASHFLOW_MANAGEMENT_BASE}/import/gaps`,
        { params: targetParams(target) },
      )
    ).data,
  listBatches: async (
    target: CashflowImportTarget,
    page: number,
    pageSize: number,
  ) =>
    (
      await v2HttpClient.get<V2PaginatedResponse<CashflowImportBatch>>(
        `${CASHFLOW_MANAGEMENT_BASE}/import/batches`,
        { params: { ...targetParams(target), page, pageSize } },
      )
    ).data,
  downloadBatchFile: async (batchId: string, fileId: string) =>
    (
      await v2HttpClient.get<Blob>(
        `${CASHFLOW_MANAGEMENT_BASE}/import/batches/${batchId}/files/${fileId}`,
        { responseType: "blob" },
      )
    ).data,
  importStatement: async (input: CashflowImportInput) =>
    (
      await v2HttpClient.post<CashflowImportResult>(
        `${CASHFLOW_MANAGEMENT_BASE}/import`,
        buildCashflowImportForm(input),
        MULTIPART,
      )
    ).data,
  rollbackBatch: async (batchId: string) =>
    (
      await v2HttpClient.delete<CashflowRollbackResult>(
        `${CASHFLOW_MANAGEMENT_BASE}/batch/${batchId}`,
      )
    ).data,
};
