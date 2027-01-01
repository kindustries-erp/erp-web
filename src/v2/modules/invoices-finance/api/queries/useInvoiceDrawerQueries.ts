import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { InvoiceDirection } from "@/v2/core/invoices";
import type { V2TableQuery } from "@/v2/shared/types/v2-table";
import {
  toInvoicePartnerItem,
  toInvoicePartnerLine,
  toInvoiceRow,
} from "../adapters/invoiceRowAdapter";
import {
  invoiceDrawerApi,
  type InvoiceLinesScope,
  type InvoicePartnerScope,
} from "../invoiceDrawerApi";

/** Đều dưới `finance-invoices` để lưu, đồng bộ hay tải tệp xong thì làm mới cùng lúc. */
const key = (name: string, ...parts: unknown[]) => [
  "finance-invoices",
  name,
  ...parts,
];

/** Bút toán còn hiệu lực của hóa đơn; `null` = chưa có. */
export const useInvoiceJournalEntryQuery = (id: string) =>
  useQuery({
    queryKey: key("journal-entry", id),
    queryFn: () => invoiceDrawerApi.journalEntry(id),
    enabled: Boolean(id),
    retry: false,
  });

export const useInvoiceTimelineQuery = (id: string) =>
  useQuery({
    queryKey: key("timeline", id),
    queryFn: () => invoiceDrawerApi.timeline(id),
    enabled: Boolean(id),
    staleTime: 15_000,
    retry: false,
  });

export const usePartnerInvoicesQuery = (
  taxCode: string,
  direction: InvoiceDirection,
  page: number,
  pageSize: number,
) =>
  useQuery({
    queryKey: key("partner", taxCode, direction, page, pageSize),
    queryFn: async () => {
      const res = await invoiceDrawerApi.partnerInvoices({
        taxCode,
        direction,
        page,
        pageSize,
      });
      return {
        items: res.items.map((inv) => toInvoiceRow(inv, direction)),
        total: res.pagination.total,
      };
    },
    enabled: Boolean(taxCode),
    placeholderData: keepPreviousData,
  });

/** Chuỗi rỗng là đối tác không có MST, khác với bỏ trống (mọi đối tác). */
const hasLinesScope = (scope: InvoiceLinesScope) => scope.taxCode !== "";

/** Khóa cache của bảng kê dòng hàng (story nạp dữ liệu theo khóa này). */
export const partnerLinesQueryKey = (
  scope: InvoiceLinesScope,
  query: V2TableQuery,
) => key("partner-lines", scope.taxCode, scope.direction, query);

/** Bảng kê dòng hàng của mọi hóa đơn cùng chiều, có `taxCode` thì chỉ của đối tác đó. */
export const usePartnerLinesQuery = (
  scope: InvoiceLinesScope,
  query: V2TableQuery,
) =>
  useQuery({
    queryKey: partnerLinesQueryKey(scope, query),
    queryFn: async () => {
      const res = await invoiceDrawerApi.partnerLines(scope, query);
      return {
        items: res.items.map(toInvoicePartnerLine),
        total: res.pagination.total,
        summaries: res.summaries,
        notes: res.extraData,
      };
    },
    enabled: hasLinesScope(scope),
    placeholderData: keepPreviousData,
  });

export const partnerItemsQueryKey = (
  scope: InvoiceLinesScope,
  query: V2TableQuery,
) => key("partner-items", scope.taxCode, scope.direction, query);

/** Bảng kê gom theo mặt hàng, cùng phạm vi với bảng kê dòng hàng. */
export const usePartnerItemsQuery = (
  scope: InvoiceLinesScope,
  query: V2TableQuery,
) =>
  useQuery({
    queryKey: partnerItemsQueryKey(scope, query),
    queryFn: async () => {
      const res = await invoiceDrawerApi.partnerItems(scope, query);
      return {
        items: res.items.map(toInvoicePartnerItem),
        total: res.pagination.total,
        summaries: res.summaries,
      };
    },
    enabled: hasLinesScope(scope),
    placeholderData: keepPreviousData,
  });

export const partnerDebtQueryKey = (scope: InvoicePartnerScope) =>
  key("partner-debt", scope.taxCode, scope.direction);

/** Phân tích công nợ của đối tác theo chiều hóa đơn. */
export const usePartnerDebtQuery = (scope: InvoicePartnerScope) =>
  useQuery({
    queryKey: partnerDebtQueryKey(scope),
    queryFn: () => invoiceDrawerApi.partnerDebt(scope),
    enabled: Boolean(scope.taxCode),
  });
