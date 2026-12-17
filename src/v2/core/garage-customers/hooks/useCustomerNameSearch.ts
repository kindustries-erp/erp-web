import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { useV2DebouncedValue } from "@/v2/shared/hooks/useV2DebouncedValue";
import { garageCustomersApi } from "../api/garageCustomersApi";
import { garageCustomerPhoneKeys } from "../api/garageCustomerKeys";
import type { GarageCustomerApi } from "../api/garageCustomerApi.type";

/** Số ký tự tối thiểu để gợi ý theo tên (khớp API `suggest`). */
export const NAME_SUGGEST_MIN_CHARS = 2;

type NameApi = Pick<GarageCustomerApi, "suggest">;

/** Gợi ý khách garage theo tên đang gõ (bỏ dấu ở API), chờ ngừng gõ 300ms. */
export function useCustomerNameSearch(
  name: string,
  {
    api = garageCustomersApi,
    enabled = true,
  }: { api?: NameApi; enabled?: boolean } = {},
) {
  const q = useV2DebouncedValue(name.trim());
  const canSuggest = enabled && q.length >= NAME_SUGGEST_MIN_CHARS;
  const suggest = useQuery({
    queryKey: garageCustomerPhoneKeys.nameSuggest(q),
    queryFn: () => api.suggest(q),
    enabled: canSuggest,
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });
  return {
    suggestions: canSuggest ? (suggest.data ?? []) : [],
    suggesting: canSuggest && suggest.isFetching,
  };
}
