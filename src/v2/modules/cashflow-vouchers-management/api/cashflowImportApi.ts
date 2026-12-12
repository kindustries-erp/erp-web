import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import { CASHFLOW_MANAGEMENT_BASE } from "./cashflowManagementApi";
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
  return form;
};

export const cashflowImportApi = {
  importStatement: async (input: CashflowImportInput) =>
    (
      await v2HttpClient.post<CashflowImportResult>(
        `${CASHFLOW_MANAGEMENT_BASE}/import`,
        buildCashflowImportForm(input),
        // v2HttpClient mặc định JSON: thiếu header này axios biến FormData thành JSON.
        { headers: { "Content-Type": "multipart/form-data" } },
      )
    ).data,
  rollbackBatch: async (batchId: string) =>
    (
      await v2HttpClient.delete<CashflowRollbackResult>(
        `${CASHFLOW_MANAGEMENT_BASE}/batch/${batchId}`,
      )
    ).data,
};
