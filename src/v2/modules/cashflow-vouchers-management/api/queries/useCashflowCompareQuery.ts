import { useQueries } from "@tanstack/react-query";
import { cashflowManagementApi } from "../cashflowManagementApi";
import type { CashflowManagementDetail } from "../dtos/cashflowManagement.dto";
import { cashflowManagementKeys } from "./cashflowManagementKeys";

const STALE_TIME = 30_000;
const MAX_COMPARE_ITEMS = 3;

export interface CashflowCompareQueryItem {
  id: string;
  data: CashflowManagementDetail | undefined;
  isPending: boolean;
  error: unknown;
}

/** Tải song song chi tiết tối đa 3 giao dịch dòng tiền để so sánh, dùng chung cache với drawer chi tiết. */
export function useCashflowCompareQuery(
  ids: readonly string[],
  enabled = true,
): CashflowCompareQueryItem[] {
  const sliced = ids.slice(0, MAX_COMPARE_ITEMS);
  const results = useQueries({
    queries: sliced.map((id) => ({
      queryKey: cashflowManagementKeys.detail(id),
      queryFn: () => cashflowManagementApi.get(id),
      enabled: enabled && Boolean(id),
      staleTime: STALE_TIME,
    })),
  });

  return sliced.map((id, index) => ({
    id,
    data: results[index]?.data,
    isPending: results[index]?.isPending ?? false,
    error: results[index]?.error ?? null,
  }));
}
