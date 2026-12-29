import * as React from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { V2ModuleListData } from "@/v2/shared/components";
import type { V2SummaryMetric, V2TableQuery } from "@/v2/shared/types/v2-table";
import type { EmployeeRecord } from "../../domain/employee";
import type { EmployeeApi } from "../employeeApi.type";
import type { EmployeeKeys } from "../employeeKeys";

export interface UseEmployeesQueryParams {
  api: EmployeeApi;
  keys: EmployeeKeys;
  query: V2TableQuery;
  /** Chỉ nhân viên của chi nhánh này; bỏ trống là toàn công ty */
  branchId?: string;
  onError?: (error: unknown) => void;
}

/** Metric của cột "Mã" (đếm dòng): tổng toàn bộ, số dòng trang hiện tại, lũy kế đến hết trang */
const countMetric = (
  data: { pagination?: { total: number }; items?: unknown[] } | undefined,
  query: V2TableQuery,
): V2SummaryMetric => {
  const total = data?.pagination?.total ?? 0;
  return {
    total,
    pageSubtotal: data?.items?.length ?? 0,
    cumulative: Math.min(query.page * query.pageSize, total),
  };
};

export function useEmployeesQuery({
  api,
  keys,
  query,
  branchId,
  onError,
}: UseEmployeesQueryParams): V2ModuleListData<EmployeeRecord> {
  const result = useQuery({
    queryKey: [...keys.list(query), branchId ?? null],
    queryFn: () => api.list(query, { branchId }),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });

  React.useEffect(() => {
    if (result.error) onError?.(result.error);
  }, [result.error, onError]);

  return {
    items: result.data?.items ?? [],
    total: result.data?.pagination.total ?? 0,
    summaries: {
      employeeCode: countMetric(result.data, query),
      ...result.data?.summaries,
    },
    loading: result.isFetching,
    refetch: () => void result.refetch(),
  };
}
