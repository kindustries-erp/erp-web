import * as React from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { isV2PhoneComplete, toV2ZaloPhone } from "@/v2/shared/utils/v2Phone";
import { garageCustomersApi } from "../api/garageCustomersApi";
import { garageCustomerPhoneKeys } from "../api/garageCustomerKeys";
import type { GarageCustomerApi } from "../api/garageCustomerApi.type";

/** Số chữ số tối thiểu để gợi ý. */
export const PHONE_SUGGEST_MIN_DIGITS = 3;
const DEBOUNCE_MS = 300;

function useDebounced<T>(value: T, ms: number): T {
  const [debounced, setDebounced] = React.useState(value);
  React.useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), ms);
    return () => window.clearTimeout(timer);
  }, [value, ms]);
  return debounced;
}

type PhoneApi = Pick<GarageCustomerApi, "suggest" | "lookup">;

/**
 * Gợi ý và tra khách theo SĐT đang gõ (`local` là số thuê bao sau `+84`):
 * - Từ 3 số: gợi ý theo phần đầu số (chờ ngừng gõ 300ms).
 * - Đủ 9 số: tra đúng số để tự gắn khách khi người dùng không chọn gợi ý.
 */
export function useCustomerPhoneSearch(
  local: string,
  api: PhoneApi = garageCustomersApi,
) {
  const q = useDebounced(local, DEBOUNCE_MS);
  const canSuggest = q.length >= PHONE_SUGGEST_MIN_DIGITS;
  const suggest = useQuery({
    queryKey: garageCustomerPhoneKeys.suggest(q),
    queryFn: () => api.suggest(q),
    enabled: canSuggest,
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });

  const full = toV2ZaloPhone(local);
  const lookup = useQuery({
    queryKey: garageCustomerPhoneKeys.lookup(full ?? ""),
    queryFn: () => api.lookup(full!),
    enabled: Boolean(full),
    staleTime: 30_000,
  });

  return {
    suggestions: canSuggest ? (suggest.data ?? []) : [],
    suggesting: suggest.isFetching,
    /** Khách đúng SĐT (khi đủ 9 số); `null` là chưa có khách. `undefined` khi chưa tra xong. */
    match: isV2PhoneComplete(local) ? lookup.data : undefined,
    looking: lookup.isFetching,
  };
}
