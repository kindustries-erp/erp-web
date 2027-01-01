import * as React from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { V2ModuleListData } from "@/v2/shared/components";
import type { V2TableQuery } from "@/v2/shared/types/v2-table";
import type {
  GarageCashflowListFilter,
  GarageCashflowRow,
} from "../dtos/garageCashflow.dto";
import { garageCashflowApi as api } from "../garageCashflowApi";
import { garageCashflowKeys as keys } from "./garageCashflowKeys";

/** Danh sách cho tab bảng; tổng cột lấy từ `summaries` của API. */
export function useGarageCashflowListQuery(
  query: V2TableQuery,
  filter: GarageCashflowListFilter,
  onError?: (error: unknown) => void,
): V2ModuleListData<GarageCashflowRow> {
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

export const useGarageCashflowDashboardQuery = (
  dateFrom?: string,
  dateTo?: string,
  enabled = true,
) =>
  useQuery({
    enabled,
    queryKey: keys.dashboard(dateFrom, dateTo),
    queryFn: () => api.dashboard(dateFrom, dateTo),
    staleTime: 30_000,
  });

/** Số liệu chip tab thu chi (`GET stats`). */
export const useGarageCashflowStatsQuery = (
  dateFrom?: string,
  dateTo?: string,
) =>
  useQuery({
    queryKey: keys.stats(dateFrom, dateTo),
    queryFn: () => api.stats(dateFrom, dateTo),
    staleTime: 30_000,
  });

export const useGarageCashflowDetailQuery = (id: string | null) =>
  useQuery({
    queryKey: keys.detail(id ?? ""),
    queryFn: () => api.get(id as string),
    enabled: !!id,
  });

export const useGarageCashflowAllocationsQuery = (id: string | null) =>
  useQuery({
    queryKey: keys.allocations(id ?? ""),
    queryFn: () => api.allocations(id as string),
    enabled: !!id,
  });
