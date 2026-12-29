import * as React from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { V2TableQuery } from "@/v2/shared/types/v2-table";
import type { V2ModuleListData } from "@/v2/shared/components";
import type {
  FakeInvoice,
  InvoiceDirection,
  InvoiceExcludedSummary,
  InvoiceListFilter,
} from "@/v2/core/invoices";
import { INVOICE_ROWS, queryInvoices } from "@/v2/core/invoices";
import { v2InvoiceQueryToParams } from "../adapters/invoiceQueryAdapter";
import { financeInvoiceV2Api } from "../financeInvoiceV2Api";
import { isInvoiceSampleMode } from "../sampleMode";
import { toInvoiceRow, toInvoiceSummary } from "../adapters/invoiceRowAdapter";

const useSampleMode = isInvoiceSampleMode;

export interface InvoiceListData extends V2ModuleListData<FakeInvoice> {
  /** Hóa đơn bị thay thế/hủy trong kết quả lọc, không nằm trong dòng tổng */
  excluded?: InvoiceExcludedSummary;
}

export function useInvoiceList(
  direction: InvoiceDirection,
  listFilter: InvoiceListFilter,
  query: V2TableQuery,
  onError?: (error: unknown) => void,
): InvoiceListData {
  const sampleMode = useSampleMode();
  const params = React.useMemo(
    () => v2InvoiceQueryToParams(direction, listFilter, query),
    [direction, listFilter, query],
  );

  const result = useQuery({
    queryKey: ["finance-invoices", direction, listFilter, query, sampleMode],
    queryFn: async () => {
      if (sampleMode) {
        return {
          ...queryInvoices(INVOICE_ROWS[direction], query, listFilter),
          excluded: undefined,
        };
      }
      const res = await financeInvoiceV2Api.list(params);
      return {
        items: res.items.map((inv) => toInvoiceRow(inv, direction)),
        total: res.pagination.total,
        summaries: toInvoiceSummary(res.summaries),
        excluded: res.extraData?.excludedInvoices ?? undefined,
      };
    },
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });

  React.useEffect(() => {
    if (result.error) onError?.(result.error);
  }, [result.error, onError]);

  return {
    items: result.data?.items ?? [],
    total: result.data?.total ?? 0,
    loading: result.isFetching,
    refetch: () => void result.refetch(),
    summaries: result.data?.summaries,
    excluded: result.data?.excluded,
  };
}
