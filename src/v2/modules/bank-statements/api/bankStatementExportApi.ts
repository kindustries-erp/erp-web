import { createExportJobApi } from "@/v2/core/export-jobs";
import type {
  BankStatementExportHistoryResponse,
  BankStatementExportQuery,
  BankStatementExportStartResult,
} from "./dtos/bankStatementExport.dto";

const createBankStatementExportApi = (basePath: string) =>
  createExportJobApi<
    BankStatementExportQuery,
    BankStatementExportStartResult,
    BankStatementExportHistoryResponse
  >(basePath);

/** Client của một job xuất sao kê / sổ quỹ (start, lịch sử, tải file). */
export type BankStatementExportApi = ReturnType<
  typeof createBankStatementExportApi
>;

/** Xuất sao kê V1 (`bank-transactions-core`). */
export const bankStatementExportApi = createBankStatementExportApi(
  "/api/v1/bank-transactions-core/export/excel/background",
);
export const BANK_STATEMENT_EXPORT_STREAM_PATH =
  "/api/v1/bank-transactions-core/export/excel/progress/stream";

/**
 * Xuất sao kê / sổ quỹ của dòng tiền V2 (`cashflow-vouchers-management`).
 * Cùng job nền và cùng processId SSE `bank-statement-xlsx-export` với V1.
 */
export const CASHFLOW_MANAGEMENT_EXPORT_BASE =
  "/api/v2/cashflow-vouchers-management/export/excel";
export const cashflowManagementExportApi = createBankStatementExportApi(
  `${CASHFLOW_MANAGEMENT_EXPORT_BASE}/background`,
);
export const CASHFLOW_MANAGEMENT_EXPORT_STREAM_PATH = `${CASHFLOW_MANAGEMENT_EXPORT_BASE}/progress/stream`;
