import * as React from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { V2ModuleListData } from "@/v2/shared/components";
import type { V2TableQuery } from "@/v2/shared/types/v2-table";
import type { GarageCustomerRecord } from "../../domain/garageCustomer";
import type { GarageCustomerApi } from "../garageCustomerApi.type";
import type { GarageCustomerKeys } from "../garageCustomerKeys";

export interface UseGarageCustomersQueryParams {
  api: GarageCustomerApi;
  keys: GarageCustomerKeys;
  query: V2TableQuery;
  onError?: (error: unknown) => void;
}

/** Danh sách khách garage cho tab bảng; cột "Mã" là đếm dòng (tổng, trang, lũy kế). */
export function useGarageCustomersQuery({
  api,
  keys,
  query,
  onError,
}: UseGarageCustomersQueryParams): V2ModuleListData<GarageCustomerRecord> {
  const result = useQuery({
    queryKey: keys.list(query),
    queryFn: () => api.list(query),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });

  React.useEffect(() => {
    if (result.error) onError?.(result.error);
  }, [result.error, onError]);

  const items = result.data?.items ?? [];
  const total = result.data?.total ?? 0;
  return {
    items,
    total,
    summaries: {
      code: {
        total,
        pageSubtotal: items.length,
        cumulative: Math.min(query.page * query.pageSize, total),
      },
    },
    loading: result.isFetching,
    refetch: () => void result.refetch(),
  };
}
