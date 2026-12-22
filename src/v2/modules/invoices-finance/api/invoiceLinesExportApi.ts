import { createExportJobApi } from "@/v2/core/export-jobs";
import type { V2TableQuery } from "@/v2/shared/types/v2-table";
import { toTableParams } from "./adapters/invoiceQueryAdapter";
import { toScopeParams, type InvoicePartnerScope } from "./invoiceDrawerApi";

/** Body của job: query của bảng "Theo dòng", file luôn lấy đủ mọi trang. */
export const toLinesExportPayload = (
  scope: InvoicePartnerScope,
  query: V2TableQuery,
) => {
  const params = toTableParams(query);
  return {
    ...toScopeParams(scope),
    search: params.search,
    sort: params.sort,
    column_search: params.column_search,
    column_filters: params.column_filters,
    column_operators: params.column_operators,
    date_ranges: params.date_ranges,
  };
};

/** Job nền xuất Excel bảng kê HHDV theo đối tác. */
export const invoiceLinesExportApi = createExportJobApi<
  ReturnType<typeof toLinesExportPayload>
>("/api/v2/invoices/lines/export");
