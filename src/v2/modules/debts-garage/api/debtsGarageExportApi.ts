import { createExportJobApi } from "@/v2/core/export-jobs";
import { DEBTS_GARAGE_BASE } from "./debtsGarageApi";

/** Loại file xuất: phải thu, phải trả, hoặc cả hai (2 sheet). */
export const DEBTS_GARAGE_EXPORT_KINDS = [
  "customers",
  "suppliers",
  "all",
] as const;
export type DebtsGarageExportKind = (typeof DEBTS_GARAGE_EXPORT_KINDS)[number];

/** Body bắt đầu job = bộ lọc của bảng (`toDebtFilterParams`), không phân trang. */
export type DebtsGarageExportQuery = Record<string, string | undefined>;

export const debtsGarageExportApi = (kind: DebtsGarageExportKind) =>
  createExportJobApi<DebtsGarageExportQuery>(
    `${DEBTS_GARAGE_BASE}/export/${kind}`,
  );

export const debtsGarageExportHistoryKey = (kind: DebtsGarageExportKind) =>
  ["v2", "debts-garage", "export-history", kind] as const;
