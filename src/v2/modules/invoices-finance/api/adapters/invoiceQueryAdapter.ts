import { TableSortState, type V2TableQuery } from "@/v2/shared/types/v2-table";
import { toSummaryKeysParam } from "@/v2/shared/utils/toSummaryKeysParam";
import type { InvoiceDirection, InvoiceListFilter } from "@/v2/core/invoices";

/** Tham số `GET /api/v2/invoices` (xem `QueryInvoiceDto` và `TableQueryDto` phía API) */
export interface InvoiceListQueryParams {
  direction?: "IN" | "OUT";
  page: number;
  pageSize: number;
  search?: string;
  /** `a,-b`: dấu `-` là giảm dần */
  sort?: string;
  column_search?: string;
  column_filters?: string;
  column_operators?: string;
  date_ranges?: string;
  date_from?: string;
  date_to?: string;
  /** CSV các key cột cần tổng, lấy từ `toSummaryKeysParam` */
  summary_keys?: string;
}

/** Điều kiện cột tương ứng từng mục của popover "Bộ lọc" */
const LIST_FILTER_COLUMNS: Record<
  InvoiceListFilter,
  { key: string; values: string[] } | null
> = {
  all: null,
  new: { key: "taxInvoiceStatus", values: ["1"] },
  replacement: { key: "taxInvoiceStatus", values: ["2", "4"] },
  adjustment: { key: "taxInvoiceStatus", values: ["3", "5"] },
  "pdf-available": { key: "pdfStatus", values: ["AVAILABLE"] },
  // Tải lỗi cũng là chưa có file
  "pdf-missing": { key: "pdfStatus", values: ["MISSING", "FAILED"] },
};

/** Chuỗi sắp xếp của API v2 từ danh sách sort của bảng */
export function toSortParam(sorts: V2TableQuery["sorts"]): string | undefined {
  if (sorts.length === 0) return undefined;
  return sorts
    .map((sort) =>
      sort.direction === TableSortState.DESC
        ? `-${sort.columnKey}`
        : sort.columnKey,
    )
    .join(",");
}

const toJsonParam = (value: object): string | undefined =>
  Object.keys(value).length ? JSON.stringify(value) : undefined;

/** Phần tham số chung của mọi bảng server: trang, tìm kiếm, sắp xếp, lọc cột và cột cần tổng */
export const toTableParams = (query: V2TableQuery) => ({
  page: query.page,
  pageSize: query.pageSize,
  search: query.search?.trim() || undefined,
  sort: toSortParam(query.sorts),
  column_search: toJsonParam(query.columnSearch),
  column_filters: toJsonParam(query.columnFilters),
  column_operators: toJsonParam(query.columnOperators),
  date_ranges: toJsonParam(query.dateRanges),
  summary_keys: toSummaryKeysParam(query),
});

export function v2InvoiceQueryToParams(
  direction: InvoiceDirection,
  listFilter: InvoiceListFilter,
  query: V2TableQuery,
): InvoiceListQueryParams {
  const columnFilters: Record<string, string[]> = { ...query.columnFilters };

  // Người dùng đã lọc đúng cột đó ở tiêu đề thì điều kiện ở cột thắng
  const preset = LIST_FILTER_COLUMNS[listFilter];
  if (preset && !columnFilters[preset.key]?.length) {
    columnFilters[preset.key] = preset.values;
  }

  // Khoảng ngày của cột hóa đơn: API v2 nhận YYYY-MM-DD
  const dateRange = query.dateRanges.invoiceDate;

  return {
    ...toTableParams({ ...query, columnFilters }),
    direction,
    date_from: dateRange?.from || undefined,
    date_to: dateRange?.to || undefined,
  };
}
