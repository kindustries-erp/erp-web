import type { InvoiceDirection } from "@/v2/core/invoices";
import type { V2TableQuery } from "@/v2/shared/types/v2-table";

/** Cách xem của tab mua vào / bán ra: danh sách hóa đơn, từng dòng hàng, gom theo mặt hàng. */
export type InvoiceViewKind = "invoices" | "lines" | "items";
export type InvoiceLineGroup = "all" | "goods" | "discount";

const VIEW_KINDS: readonly InvoiceViewKind[] = ["invoices", "lines", "items"];

/** Khóa tab trên URL: `in`, `in-lines`, `in-items`, `out`, `out-lines`, `out-items`. */
export const invoiceViewTabKey = (
  direction: InvoiceDirection,
  view: InvoiceViewKind,
): string => {
  const base = direction.toLowerCase();
  return view === "invoices" ? base : `${base}-${view}`;
};

/** Chiều hóa đơn của tab; `null` là tab không theo chiều (Tổng quan, Hóa đơn nháp). */
export const invoiceTabDirection = (
  tabKey: string,
): InvoiceDirection | null => {
  const directions: InvoiceDirection[] = ["IN", "OUT"];
  return (
    directions.find((direction) =>
      VIEW_KINDS.some((view) => invoiceViewTabKey(direction, view) === tabKey),
    ) ?? null
  );
};

export const parseInvoiceLineGroup = (
  value: string | null,
): InvoiceLineGroup =>
  value === "goods" || value === "discount" ? value : "all";

/** Bộ lọc nhanh Hàng hóa / Chiết khấu thành điều kiện cột `lineGroup` của API. */
export const withInvoiceLineGroup = (
  query: V2TableQuery,
  group: InvoiceLineGroup,
): V2TableQuery =>
  group === "all"
    ? query
    : {
        ...query,
        columnFilters: {
          ...query.columnFilters,
          lineGroup: [group.toUpperCase()],
        },
      };

/** File Excel lọc trên từng dòng, nên từ bảng đã gom chỉ mang theo được khoảng ngày hóa đơn. */
export const toItemsExportQuery = (query: V2TableQuery): V2TableQuery => ({
  ...query,
  search: "",
  sorts: [],
  columnFilters: {},
  columnSearch: {},
  columnOperators: {},
});
