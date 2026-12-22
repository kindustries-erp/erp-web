import type { V2ExportMode } from "@/v2/shared/components";
import type { InvoiceExportQuery } from "../../api/dtos/invoiceExport.dto";

/** Bộ lọc bảng đang xem, dùng cho chế độ "Theo filter hiện tại" */
export type InvoiceExportBaseQuery = Pick<
  InvoiceExportQuery,
  "direction" | "search" | "date_from" | "date_to"
>;

/**
 * Payload job xuất. Theo kỳ: chiều + khoảng ngày của kỳ. Theo filter: chiều, từ khóa
 * và khoảng ngày của bảng. Luôn gửi cột đã chọn.
 */
export function buildInvoiceExportPayload(input: {
  mode: V2ExportMode;
  dateFrom: string;
  dateTo: string;
  base: InvoiceExportBaseQuery;
  selectedColumns: string[];
}): InvoiceExportQuery {
  const { mode, dateFrom, dateTo, base, selectedColumns } = input;
  if (mode === "by-period") {
    return {
      direction: base.direction,
      date_from: dateFrom,
      date_to: dateTo,
      selected_columns: selectedColumns,
    };
  }
  const query: InvoiceExportQuery = {
    direction: base.direction,
    selected_columns: selectedColumns,
  };
  if (base.search?.trim()) query.search = base.search.trim();
  if (base.date_from) query.date_from = base.date_from;
  if (base.date_to) query.date_to = base.date_to;
  return query;
}

/** Số điều kiện lọc đang áp (từ khóa, khoảng ngày) */
export function countInvoiceExportFilters(
  base: InvoiceExportBaseQuery,
): number {
  return (
    (base.search?.trim() ? 1 : 0) + (base.date_from || base.date_to ? 1 : 0)
  );
}
