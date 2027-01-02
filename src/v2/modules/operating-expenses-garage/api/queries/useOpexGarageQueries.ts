import * as React from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type {
  OperatingExpenseListFilter,
  OperatingExpenseRecord,
} from "@/v2/core/operating-expenses";
import type { V2ModuleListData } from "@/v2/shared/components";
import type { V2TableQuery } from "@/v2/shared/types/v2-table";
import { operatingExpensesGarageApi as api } from "../operatingExpensesGarageApi";
import {
  opexGarageAutoCostApi,
  type OpexAutoCostKind,
} from "../opexGarageAutoCostApi";
import {
  opexGarageBranchesKey,
  opexGarageAutoCostKey,
  opexGarageKeys,
} from "./opexGarageKeys";

/** Danh sách cho tab bảng; tổng cột lấy từ `summaries` của API. */
export function useOpexGarageListQuery(
  query: V2TableQuery,
  filter: OperatingExpenseListFilter,
  onError?: (error: unknown) => void,
): V2ModuleListData<OperatingExpenseRecord> {
  const result = useQuery({
    queryKey: opexGarageKeys.list(query, filter),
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

export const useOpexGarageDetailQuery = (id: string | null) =>
  useQuery({
    queryKey: opexGarageKeys.detail(id ?? ""),
    queryFn: () => api.get(id as string),
    enabled: !!id,
  });

export const useOpexGarageBranchesQuery = () =>
  useQuery({
    queryKey: opexGarageBranchesKey,
    queryFn: () => api.listBranches(),
    staleTime: 5 * 60_000,
  });

/** Chi phí tự lấy cả năm (khấu hao, nhân sự); năm trước 2027 vẫn là số nhập tay nên không hỏi. */
export const useOpexGarageAutoCostQuery = (
  kind: OpexAutoCostKind,
  year: number,
) =>
  useQuery({
    queryKey: opexGarageAutoCostKey(kind, year),
    queryFn: () => opexGarageAutoCostApi.list(kind, `${year}-01`, `${year}-12`),
    staleTime: 30_000,
  });
