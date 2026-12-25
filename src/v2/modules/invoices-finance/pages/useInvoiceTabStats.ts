import { useQuery } from "@tanstack/react-query";
import type { V2StatsResponse } from "@/v2/shared/types/v2-stats";
import { financeInvoiceV2Api } from "../api/financeInvoiceV2Api";
import { isInvoiceSampleMode } from "../api/sampleMode";

export const INVOICE_TAB_STATS_QUERY_KEY = ["finance-invoices", "tab-stats"];

const sampleTabStats = (): V2StatsResponse => ({
  total: 0,
  groups: {
    directionCount: { IN: 0, OUT: 0 },
    directionTotal: { IN: 2_002_000_000, OUT: 3_729_000_000 },
    directionPreVat: { IN: 1_820_000_000, OUT: 3_390_000_000 },
  },
  metrics: {
    monthTotal: 5_731_000_000,
    monthPreVat: 5_210_000_000,
    outMonthTotal: 3_729_000_000,
    outMonthPreVat: 3_390_000_000,
    inMonthTotal: 2_002_000_000,
    inMonthPreVat: 1_820_000_000,
  },
});

/** Tải số liệu tháng hiện tại (`V2StatsResponse`) cho chip tab của `/invoices-finance`. */
export function useInvoiceTabStats(): V2StatsResponse | undefined {
  const { data } = useQuery<V2StatsResponse>({
    queryKey: INVOICE_TAB_STATS_QUERY_KEY,
    queryFn: async () => {
      if (isInvoiceSampleMode()) return sampleTabStats();
      return financeInvoiceV2Api.getV2Stats();
    },
    staleTime: 60_000,
  });

  return data;
}
