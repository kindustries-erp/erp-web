import type { OperatingExpenseListFilter } from "@/v2/core/operating-expenses";
import type { V2ExportMode } from "@/v2/shared/components/molecules/v2-export-condition-section";
import type { V2TableQuery } from "@/v2/shared/types/v2-table";
import { toOpexGarageListParams } from "../../api/operatingExpensesGarageApi";
import type { OpexGarageExportQuery } from "../../api/opexGarageExportApi";

/** Cột cố định của file (khớp `opex-workbook.builder.ts` bên API). */
export const OPEX_EXPORT_COLUMNS = [
  "period",
  "costGroup",
  "categoryCode",
  "categoryName",
  "amount",
  "ojAmount",
  "recurrenceType",
  "recurrenceUntil",
  "branches",
  "source",
  "fromVoucher",
  "note",
] as const;

/** `YYYY-MM-DD` → `YYYY-MM` */
const toMonth = (date: string) => (date ? date.slice(0, 7) : undefined);

const drop = <T extends object>(obj: T): OpexGarageExportQuery =>
  Object.fromEntries(
    Object.entries(obj).filter(([, v]) => v !== undefined && v !== ""),
  ) as OpexGarageExportQuery;

export interface OpexExportPayloadInput {
  mode: V2ExportMode;
  dateFrom: string;
  dateTo: string;
  /** Nhóm chi phí của tab đang xem (luôn áp dụng) */
  filter: OperatingExpenseListFilter;
  /** Query bảng đang xem, dùng cho chế độ "Theo filter hiện tại" */
  tableQuery: V2TableQuery | null;
}

/** Theo kỳ: chỉ khoảng kỳ + nhóm. Theo filter: toàn bộ bộ lọc bảng (bỏ phân trang, tổng). */
export function buildOpexExportPayload(
  input: OpexExportPayloadInput,
): OpexGarageExportQuery {
  if (input.mode === "by-current-filter" && input.tableQuery) {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { page, pageSize, summary_keys, ...rest } = toOpexGarageListParams(
      input.tableQuery,
      input.filter,
    );
    return drop(rest);
  }
  return drop({
    periodFrom: toMonth(input.dateFrom),
    periodTo: toMonth(input.dateTo),
    costGroup: input.filter.costGroup,
  });
}
