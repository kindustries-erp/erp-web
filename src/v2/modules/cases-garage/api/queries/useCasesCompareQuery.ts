import { useQueries } from "@tanstack/react-query";
import type { GarageCaseDetail } from "@/v2/core/cases-garage";
import { casesApi } from "../casesApi";
import { casesKeys } from "./casesKeys";

const STALE_TIME = 30_000;
const MAX_COMPARE_CASES = 3;

export interface CasesCompareQueryItem {
  caseId: string;
  data: GarageCaseDetail | undefined;
  isPending: boolean;
  error: unknown;
}

/** Tải song song chi tiết tối đa 3 phiếu dịch vụ để so sánh, dùng chung cache với drawer chi tiết. */
export function useCasesCompareQuery(
  caseIds: readonly string[],
  enabled = true,
): CasesCompareQueryItem[] {
  const ids = caseIds.slice(0, MAX_COMPARE_CASES);
  const results = useQueries({
    queries: ids.map((id) => ({
      queryKey: casesKeys.detailResource(id, "record"),
      queryFn: () => casesApi.detail(id),
      enabled: enabled && Boolean(id),
      staleTime: STALE_TIME,
    })),
  });

  return ids.map((caseId, index) => ({
    caseId,
    data: results[index]?.data,
    isPending: results[index]?.isPending ?? false,
    error: results[index]?.error ?? null,
  }));
}
