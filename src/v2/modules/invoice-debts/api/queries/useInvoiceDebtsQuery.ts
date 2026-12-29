import * as React from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { V2ModuleListData } from "@/v2/shared/components/templates/v2-module-page/V2ModulePage.type";
import type { V2TableQuery } from "@/v2/shared/types/v2-table";
import type {
  InvoiceDebt,
  InvoiceDebtFlag,
  InvoiceDebtPartnerType,
} from "../../domain/entities/invoiceDebt";
import type { LedgerDebtScope, PartnerDebtScope } from "../invoiceDebtsApi";
import { useInvoiceDebtsSource } from "../useInvoiceDebtsSource";
import { invoiceDebtsKeys } from "./invoiceDebtsKeys";

export function useInvoiceDebtsQuery(
  query: V2TableQuery,
  partnerType: InvoiceDebtPartnerType,
  onError?: (error: unknown) => void,
  invoiceFlag: InvoiceDebtFlag = "",
  groupLinks = false,
): V2ModuleListData<InvoiceDebt> {
  const { api, keyOf } = useInvoiceDebtsSource();
  const result = useQuery({
    queryKey: keyOf(
      invoiceDebtsKeys.list(partnerType, query, invoiceFlag, groupLinks),
    ),
    queryFn: () => api.list(query, partnerType, invoiceFlag, groupLinks),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });

  // Lỗi tải danh sách hiện toast (useQuery v5 không còn onError)
  React.useEffect(() => {
    if (result.error) onError?.(result.error);
  }, [result.error, onError]);

  return {
    items: result.data?.items ?? [],
    total: result.data?.pagination?.total ?? 0,
    summaries: result.data?.summaries,
    loading: result.isFetching,
    refetch: () => void result.refetch(),
  };
}

/** Phân tích công nợ của một đối tác; chỉ gọi khi đối tác có MST. */
export const usePartnerDebtAnalysisQuery = (scope: PartnerDebtScope | null) => {
  const { api, keyOf } = useInvoiceDebtsSource();
  return useQuery({
    queryKey: keyOf(
      invoiceDebtsKeys.partner(
        scope ?? { taxCode: "", partnerType: "CUSTOMER" },
        "analysis",
      ),
    ),
    queryFn: () => api.partnerDebt(scope as PartnerDebtScope),
    enabled: Boolean(scope?.taxCode),
  });
};

export const usePartnerDebtInvoicesQuery = (
  scope: PartnerDebtScope | null,
  page: number,
  pageSize: number,
) => {
  const { api, keyOf } = useInvoiceDebtsSource();
  return useQuery({
    queryKey: keyOf(
      invoiceDebtsKeys.partner(
        scope ?? { taxCode: "", partnerType: "CUSTOMER" },
        "invoices",
        page,
        pageSize,
      ),
    ),
    queryFn: () =>
      api.partnerInvoices(scope as PartnerDebtScope, page, pageSize),
    enabled: Boolean(scope?.taxCode),
    placeholderData: keepPreviousData,
  });
};

/** Sổ chi tiết 131/331 của một đối tác; phân trang ở server. */
export const usePartnerLedgerLinesQuery = (
  scope: LedgerDebtScope,
  page: number,
  pageSize: number,
) => {
  const { api, keyOf } = useInvoiceDebtsSource();
  return useQuery({
    queryKey: keyOf(invoiceDebtsKeys.ledger(scope, page, pageSize)),
    queryFn: () => api.ledgerLines(scope, page, pageSize),
    placeholderData: keepPreviousData,
  });
};
