import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { InvoiceDirection } from "@/v2/core/invoices";
import { toInvoiceRow } from "../adapters/invoiceRowAdapter";
import { invoiceDrawerApi } from "../invoiceDrawerApi";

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
