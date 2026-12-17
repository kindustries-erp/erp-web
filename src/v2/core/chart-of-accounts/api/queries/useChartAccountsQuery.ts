import * as React from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { V2ModuleListData } from "@/v2/shared/components/templates/v2-module-page/V2ModulePage.type";
import type { V2TableQuery } from "@/v2/shared/types/v2-table";
import type { ChartAccount } from "../../domain/chartAccount";
import { chartAccountsV2Api } from "../chartAccountsApi";
import { chartAccountsKeys } from "./chartAccountsKeys";

export function useChartAccountsQuery(
  query: V2TableQuery,
  onError?: (error: unknown) => void,
): V2ModuleListData<ChartAccount> {
  const result = useQuery({
    queryKey: chartAccountsKeys.list(query),
    queryFn: () => chartAccountsV2Api.list(query),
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
  };
}
