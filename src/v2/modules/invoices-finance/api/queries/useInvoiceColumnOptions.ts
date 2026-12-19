import type {
  V2FetchOptions,
  V2FetchOptionsParams,
  V2FetchOptionsResult,
} from "@/v2/shared/types/v2-table";
import type {
  InvoiceColumnOptionsResponseDto,
  InvoiceDirection,
} from "@/v2/core/invoices";
import { financeInvoiceV2Api } from "../financeInvoiceV2Api";
import {
  invoiceDrawerApi,
  type InvoicePartnerScope,
} from "../invoiceDrawerApi";

/** Bộ lọc cột dạng JSON của bảng; chuỗi sai định dạng thì coi như không lọc */
const parseColumnFilters = (raw?: string): Record<string, string[]> => {
  if (!raw) return {};
  try {
    const parsed: unknown = JSON.parse(raw);
    return parsed && typeof parsed === "object"
      ? (parsed as Record<string, string[]>)
      : {};
  } catch {
    return {};
  }
};

const toFetchOptionsResult = (
  res: InvoiceColumnOptionsResponseDto,
): V2FetchOptionsResult => ({
  items: res.items.map((item) =>
    typeof item === "string" ? { value: item, label: item } : item,
  ),
  total: res.pagination.total,
  next: res.pagination.next,
});

/**
 * Tạo fetchOptions cho V2StandardTable để tải động các giá trị bộ lọc của từng cột từ backend.
 */
export const createInvoiceFetchOptions = (
  direction: InvoiceDirection,
): V2FetchOptions => {
  return async (
    params: V2FetchOptionsParams,
  ): Promise<V2FetchOptionsResult> => {
    const res = await financeInvoiceV2Api.getColumnOptions({
      column: params.columnKey,
      search: params.search,
      page: params.pageParam,
      pageSize: 20,
      // Chiều hóa đơn đi qua bộ lọc cột, API v2 không có tham số direction riêng
      filters: JSON.stringify({
        ...parseColumnFilters(params.filtersStr),
        direction: [direction],
      }),
    });
    return toFetchOptionsResult(res);
  };
};

/** Giá trị lọc cột của bảng kê dòng hàng theo đối tác. */
export const createPartnerLineFetchOptions =
  (scope: InvoicePartnerScope): V2FetchOptions =>
  async (params) =>
    toFetchOptionsResult(
      await invoiceDrawerApi.partnerLineOptions(scope, params),
    );

/** Giá trị lọc cột của bảng kê gom theo mặt hàng. */
export const createPartnerItemFetchOptions =
  (scope: InvoicePartnerScope): V2FetchOptions =>
  async (params) =>
    toFetchOptionsResult(
      await invoiceDrawerApi.partnerItemOptions(scope, params),
    );
