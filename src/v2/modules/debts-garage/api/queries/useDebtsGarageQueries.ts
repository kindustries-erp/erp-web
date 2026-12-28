import * as React from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type {
  DebtDirection,
  DebtExcessKind,
  DebtGroupBy,
  DebtGroupRow,
  DebtHorizon,
  DebtListFilter,
  DebtPartyKey,
} from "@/v2/core/debts";
import type { V2ModuleListData } from "@/v2/shared/components";
import type { V2TableQuery } from "@/v2/shared/types/v2-table";
import {
  debtsGarageApi as api,
  fetchDebtGroupAllocations,
} from "../debtsGarageApi";
import { debtsGarageKeys as keys } from "./debtsGarageKeys";

const STALE = 30_000;

/** Danh sách nhóm công nợ cho tab Phải thu / Phải trả; tổng cột lấy từ `summaries`. */
export function useDebtGroupListQuery(
  direction: DebtDirection,
  query: V2TableQuery,
  filter: DebtListFilter,
  onError?: (error: unknown) => void,
): V2ModuleListData<DebtGroupRow> {
  const result = useQuery({
    queryKey: keys.list(direction, query, filter),
    queryFn: () => api.list(direction, query, filter),
    placeholderData: keepPreviousData,
    staleTime: STALE,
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

/** Phiếu trong một nhóm (drawer); chỉ chạy khi đã chọn nhóm. */
export const useDebtGroupCasesQuery = (
  direction: DebtDirection,
  groupKey: string | null,
  query: V2TableQuery,
  filter: DebtListFilter,
) =>
  useQuery({
    queryKey: keys.cases(direction, groupKey ?? "", query, filter),
    queryFn: () => api.cases(direction, groupKey as string, query, filter),
    enabled: !!groupKey,
    placeholderData: keepPreviousData,
    staleTime: STALE,
  });

export const useDebtsAnalyticsQuery = (groupBy: DebtGroupBy, enabled = true) =>
  useQuery({
    queryKey: keys.analytics(groupBy),
    queryFn: () => api.analytics(groupBy),
    staleTime: STALE,
    enabled,
  });

/** Phiếu theo mốc thời gian (drawer từ thẻ mốc); chỉ chạy khi đã chọn mốc. */
export const useDebtHorizonCasesQuery = (
  horizon: DebtHorizon | null,
  query: V2TableQuery,
  groupBy: DebtGroupBy,
) =>
  useQuery({
    queryKey: keys.horizonCases(horizon ?? "nextWeekDue", query, groupBy),
    queryFn: () => api.horizonCases(horizon as DebtHorizon, query, groupBy),
    enabled: !!horizon,
    placeholderData: keepPreviousData,
    staleTime: STALE,
  });

/** Phiếu thu dư, chi dư, chi vượt phần NCC (drawer từ thẻ); chỉ chạy khi đã chọn loại. */
export const useDebtExcessCasesQuery = (
  kind: DebtExcessKind | null,
  query: V2TableQuery,
) =>
  useQuery({
    queryKey: keys.excessCases(kind ?? "over-collected", query),
    queryFn: () => api.excessCases(kind as DebtExcessKind, query),
    enabled: !!kind,
    placeholderData: keepPreviousData,
    staleTime: STALE,
  });

/** Phiếu thu/chi của một ô theo bên; chỉ tải khi popup mở (component chỉ mount lúc đó). */
export const useDebtGroupAllocationsQuery = (
  direction: DebtDirection,
  groupBy: DebtGroupBy,
  groupKey: string,
  party: DebtPartyKey,
) =>
  useQuery({
    queryKey: [
      ...keys.all,
      "allocations",
      direction,
      groupBy,
      groupKey,
      party,
    ] as const,
    queryFn: () =>
      fetchDebtGroupAllocations(direction, groupBy, groupKey, party),
    staleTime: STALE,
  });
