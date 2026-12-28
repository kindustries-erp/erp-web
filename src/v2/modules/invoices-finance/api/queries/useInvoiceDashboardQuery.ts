import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  invoiceOverviewFixture,
  type InvoiceOverviewDto,
} from "@/v2/core/invoices";
import type { V2PeriodRange } from "@/v2/shared/utils/v2Period";
import { financeInvoiceV2Api } from "../financeInvoiceV2Api";
import { isInvoiceSampleMode } from "../sampleMode";

export const INVOICE_DASHBOARD_QUERY_KEY = ["finance-invoices", "dashboard"];

/** Số liệu tab Tổng quan theo kỳ; đổi kỳ vẫn giữ số cũ tới khi có số mới. */
export const useInvoiceDashboardQuery = (range: V2PeriodRange) =>
  useQuery<InvoiceOverviewDto>({
    queryKey: [...INVOICE_DASHBOARD_QUERY_KEY, range],
    queryFn: () =>
      isInvoiceSampleMode()
        ? Promise.resolve(invoiceOverviewFixture)
        : financeInvoiceV2Api.getOverview(range),
    placeholderData: keepPreviousData,
    staleTime: 60_000,
  });
