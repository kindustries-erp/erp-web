import { useQuery } from "@tanstack/react-query";
import { casesDashboardApi } from "../casesDashboardApi";
import { casesDashboardKeys } from "./casesDashboardKeys";

/** Số liệu chip tab; khóa nằm dưới gốc dashboard nên làm mới cùng tổng quan. */
export function useCasesDashboardStatsQuery() {
  return useQuery({
    queryKey: casesDashboardKeys.stats(),
    queryFn: () => casesDashboardApi.getStats(),
    staleTime: 30_000,
  });
}
