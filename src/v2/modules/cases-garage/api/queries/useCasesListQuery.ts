import * as React from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { V2ModuleListData } from "@/v2/shared/components/templates/v2-module-page/V2ModulePage.type";
import type { V2TableQuery } from "@/v2/shared/types/v2-table";
import type {
  GarageCaseListItem,
  GarageCaseStatusGroup,
} from "@/v2/core/cases-garage";
import type { GarageCaseSource } from "../../domain/caseQuery.type";
import { casesApi } from "../casesApi";
import { toCaseListParams } from "../caseListParams";
import { casesKeys } from "./casesKeys";

/** Dữ liệu tab danh sách phiếu (Phiếu dịch vụ, Phiếu dịch vụ OJ): dòng, tổng số và số liệu dòng tổng. */
export function useCasesListQuery(
  query: V2TableQuery,
  onError?: (error: unknown) => void,
  statusGroup?: GarageCaseStatusGroup,
  caseSource?: GarageCaseSource,
): V2ModuleListData<GarageCaseListItem> {
  const params = toCaseListParams(query, statusGroup, caseSource);
  const result = useQuery({
    queryKey: casesKeys.list(params),
    queryFn: () => casesApi.list(params),
    placeholderData: keepPreviousData,
    staleTime: 15_000,
  });

  React.useEffect(() => {
    if (result.error) onError?.(result.error);
  }, [result.error, onError]);

  return {
    items: result.data?.items ?? [],
    total: result.data?.pagination.total ?? 0,
    loading: result.isFetching,
    refetch: () => void result.refetch(),
    summaries: result.data?.summaries,
  };
}
