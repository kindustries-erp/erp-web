import type { V2ExportMode } from "@/v2/shared/components/molecules/v2-export-condition-section";
import type { V2TableQuery } from "@/v2/shared/types/v2-table";
import {
  toGarageCashflowFilterParams,
  toGarageCashflowListParams,
} from "../../api/garageCashflowApi";
import type { GarageCashflowListFilter } from "../../api/dtos/garageCashflow.dto";
import type { GarageCashflowExportQuery } from "../../api/garageCashflowExportApi";

/** Cột cố định của file (khớp `cashflow-workbook.builder.ts` bên API); khóa nhãn ở `v2.cashflowVouchers.fields`. */
export const CASHFLOW_EXPORT_COLUMNS = [
  "transDate",
  "voucherCode",
  "voucherType",
  "status",
  "receipt",
  "payment",
  "paymentMethod",
  "paymentContent",
  "licensePlate",
  "partnerName",
  "payerType",
  "note",
  "source",
] as const;

const drop = (obj: object): GarageCashflowExportQuery =>
  Object.fromEntries(
    Object.entries(obj).filter(([, v]) => v !== undefined && v !== ""),
  ) as GarageCashflowExportQuery;

export interface CashflowExportPayloadInput {
  mode: V2ExportMode;
  dateFrom: string;
  dateTo: string;
  /** Bộ lọc cố định của tab đang xem (luôn áp dụng; tab Phiếu thu chi hiện không lọc thêm) */
  filter: GarageCashflowListFilter;
  /** Query bảng đang xem, dùng cho chế độ "Theo filter hiện tại" */
  tableQuery: V2TableQuery | null;
}

/** Theo kỳ: khoảng ngày + bộ lọc tab. Theo filter: toàn bộ bộ lọc bảng (bỏ phân trang, tổng). */
export function buildCashflowExportPayload(
  input: CashflowExportPayloadInput,
): GarageCashflowExportQuery {
  if (input.mode === "by-current-filter" && input.tableQuery) {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { page, pageSize, summary_keys, ...rest } =
      toGarageCashflowListParams(input.tableQuery, input.filter);
    return drop(rest);
  }
  return drop(
    toGarageCashflowFilterParams({
      ...input.filter,
      dateFrom: input.dateFrom,
      dateTo: input.dateTo,
    }),
  );
}
