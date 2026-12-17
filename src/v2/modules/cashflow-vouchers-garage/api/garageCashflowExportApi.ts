import { createExportJobApi } from "@/v2/core/export-jobs";
import { GARAGE_CASHFLOW_BASE } from "./garageCashflowApi";

/** Body bắt đầu job xuất = query list của API (`QueryCashflowVoucherGarageDto`), không phân trang. */
export type GarageCashflowExportQuery = Record<string, string | undefined>;

export const garageCashflowExportApi =
  createExportJobApi<GarageCashflowExportQuery>(
    `${GARAGE_CASHFLOW_BASE}/export/excel/background`,
  );

export const garageCashflowExportHistoryKey = [
  "v2",
  "cashflow-vouchers-garage",
  "export-history",
] as const;
