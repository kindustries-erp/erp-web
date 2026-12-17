import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { CashflowPartnerSuggestion } from "@/v2/core/cashflow-vouchers";
import { useV2DebouncedValue } from "@/v2/shared/hooks/useV2DebouncedValue";
import { garageCashflowApi } from "../garageCashflowApi";
import { garageCashflowKeys } from "./garageCashflowKeys";

const EMPTY: CashflowPartnerSuggestion[] = [];

/** Gợi ý đối tượng thu chi theo chữ đang gõ (trễ 300 ms); chỉ gọi khi ô đang mở (`enabled`). */
export function useGarageCashflowPartnerSuggestions(
  search: string,
  enabled = true,
) {
  const term = useV2DebouncedValue(search.trim());
  const query = useQuery({
    queryKey: garageCashflowKeys.partners(term),
    queryFn: () => garageCashflowApi.partners(term),
    enabled,
    staleTime: 60_000,
    placeholderData: keepPreviousData,
  });
  return { partners: query.data ?? EMPTY, loading: query.isFetching };
}
