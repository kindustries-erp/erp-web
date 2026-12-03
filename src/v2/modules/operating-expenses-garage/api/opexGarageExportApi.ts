import { createExportJobApi } from "@/v2/core/export-jobs";
import { OPEX_GARAGE_BASE } from "./operatingExpensesGarageApi";

/** Body bắt đầu job xuất = query list của API (`QueryOperatingExpenseGarageDto`), không phân trang. */
export type OpexGarageExportQuery = Record<string, string | undefined>;

export const opexGarageExportApi = createExportJobApi<OpexGarageExportQuery>(
  `${OPEX_GARAGE_BASE}/export/excel/background`,
);

export const opexGarageExportHistoryKey = [
  "v2",
  "operating-expenses-garage",
  "export-history",
] as const;
