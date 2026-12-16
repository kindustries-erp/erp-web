import { useQueries } from "@tanstack/react-query";
import type { FakeInvoice } from "@/v2/core/invoices";
import { findInvoice } from "@/v2/core/invoices";
import { toInvoiceRow } from "../adapters/invoiceRowAdapter";
import { financeInvoiceV2Api } from "../financeInvoiceV2Api";
import { isInvoiceSampleMode } from "../sampleMode";

const STALE_TIME = 30_000;
const MAX_COMPARE_ITEMS = 3;

export interface InvoicesCompareQueryItem {
  id: string;
  data: FakeInvoice | undefined;
  isPending: boolean;
  error: unknown;
}

/** Tải song song chi tiết tối đa 3 hóa đơn để so sánh, dùng chung cache với drawer chi tiết. */
export function useInvoicesCompareQuery(
  ids: readonly string[],
  enabled = true,
): InvoicesCompareQueryItem[] {
  const sliced = ids.slice(0, MAX_COMPARE_ITEMS);
  const results = useQueries({
    queries: sliced.map((id) => ({
      queryKey: ["finance-invoices", "detail", id],
      queryFn: async () => {
        if (isInvoiceSampleMode()) return findInvoice(id);
        const dto = await financeInvoiceV2Api.get(id);
        return toInvoiceRow(dto, dto.direction ?? "IN");
      },
      enabled: enabled && Boolean(id),
      staleTime: STALE_TIME,
    })),
  });

  return sliced.map((id, index) => ({
    id,
    data: results[index]?.data,
    isPending: results[index]?.isPending ?? false,
    error: results[index]?.error ?? null,
  }));
}
