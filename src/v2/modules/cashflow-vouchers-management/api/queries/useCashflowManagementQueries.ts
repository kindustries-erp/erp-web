import * as React from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { V2ModuleListData } from "@/v2/shared/components";
import type { V2TableQuery } from "@/v2/shared/types/v2-table";
import { cashflowInvoiceLinksApi } from "../cashflowInvoiceLinksApi";
import { cashflowManagementApi as api } from "../cashflowManagementApi";
import type {
  CashflowBankAccount,
  CashflowCashBook,
  CashflowManagementListFilter,
  CashflowManagementRow,
  CashflowSourceType,
} from "../dtos/cashflowManagement.dto";
import { cashflowManagementKeys as keys } from "./cashflowManagementKeys";

/** Danh sách cho tab bảng; tổng thu/chi lấy từ `summaries` của API. */
export function useCashflowManagementListQuery(
  query: V2TableQuery,
  filter: CashflowManagementListFilter,
  onError?: (error: unknown) => void,
): V2ModuleListData<CashflowManagementRow> {
  const result = useQuery({
    queryKey: keys.list(query, filter),
    queryFn: () => api.list(query, filter),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });

  React.useEffect(() => {
    if (result.error) onError?.(result.error);
  }, [result.error, onError]);

  return {
    items: result.data?.items ?? [],
    total: result.data?.total ?? 0,
    summaries: result.data?.summaries,
    loading: result.isFetching,
    refetch: () => void result.refetch(),
  };
}

export const useCashflowManagementDetailQuery = (id: string | null) =>
  useQuery({
    queryKey: keys.detail(id ?? ""),
    queryFn: () => api.get(id as string),
    enabled: !!id,
  });

export const useCashflowInvoiceSuggestionsQuery = (
  id: string | null,
  enabled = true,
  search = "",
) =>
  useQuery({
    queryKey: keys.suggestions(id ?? "", search),
    queryFn: () => cashflowInvoiceLinksApi.suggestions(id as string, search),
    enabled: !!id && enabled,
  });

/** Tài khoản ngân hàng (BANK) hoặc sổ quỹ (CASH) dạng lựa chọn cho bộ lọc. */
export const useCashflowAccountOptionsQuery = (
  sourceType: CashflowSourceType,
) =>
  useQuery({
    queryKey: keys.accounts(sourceType),
    queryFn: async () =>
      sourceType === "BANK"
        ? (await api.bankAccounts()).map((a) => ({
            value: a.id,
            label: `${a.bankCode} ${a.accountNumber} · ${a.accountName}`,
          }))
        : (await api.cashBooks()).map((b) => ({ value: b.id, label: b.name })),
    staleTime: 5 * 60_000,
  });

/** Tài khoản NH hoặc sổ quỹ ở dạng đầy đủ (mã ngân hàng, chi nhánh, lần upload cuối). */
export const useCashflowAccountRowsQuery = (
  sourceType: CashflowSourceType,
  enabled = true,
) =>
  useQuery({
    queryKey: keys.accountRows(sourceType),
    queryFn: async (): Promise<(CashflowBankAccount | CashflowCashBook)[]> =>
      sourceType === "BANK" ? api.bankAccounts() : api.cashBooks(),
    enabled,
    staleTime: 60_000,
  });

/** Thống kê tổng hợp theo nguồn & từng tài khoản (`V2StatsResponse`) hiển thị trên chip tab. */
export const useCashflowTabStatsQuery = (enabled = true) =>
  useQuery({
    queryKey: keys.stats(),
    queryFn: () => api.stats(),
    enabled,
    staleTime: 60_000,
  });
