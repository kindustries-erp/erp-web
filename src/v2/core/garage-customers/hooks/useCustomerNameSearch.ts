import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { useV2DebouncedValue } from "@/v2/shared/hooks/useV2DebouncedValue";
import { garageCustomersApi } from "../api/garageCustomersApi";
import { garageCustomerPhoneKeys } from "../api/garageCustomerKeys";
import type { GarageCustomerApi } from "../api/garageCustomerApi.type";
import type { GarageCustomerType } from "../domain/garageCustomer";

/** Số ký tự tối thiểu để gợi ý theo tên (khớp API `suggest`). */
export const NAME_SUGGEST_MIN_CHARS = 2;

type NameApi = Pick<GarageCustomerApi, "suggest">;
/** Số khách tối đa trả về khi gợi ý theo loại (khớp giới hạn API). */
const TYPE_SUGGEST_LIMIT = 20;

/**
 * Gợi ý khách garage theo tên đang gõ (bỏ dấu ở API), chờ ngừng gõ 300ms.
 * `customerType`: chỉ gợi ý khách loại đó (vd. Bảo hiểm cho ô Bên bảo hiểm); chưa gõ thì liệt kê
 * các khách đầu tiên của loại đó (dropdown).
 */
export function useCustomerNameSearch(
  name: string,
  {
    api = garageCustomersApi,
    enabled = true,
    customerType,
  }: {
    api?: NameApi;
    enabled?: boolean;
    customerType?: GarageCustomerType;
  } = {},
) {
  const q = useV2DebouncedValue(name.trim());
  const canSuggest =
    enabled && (Boolean(customerType) || q.length >= NAME_SUGGEST_MIN_CHARS);
  const suggest = useQuery({
    queryKey: garageCustomerPhoneKeys.nameSuggest(q, customerType),
    queryFn: () =>
      customerType
        ? api.suggest(q, TYPE_SUGGEST_LIMIT, customerType)
        : api.suggest(q),
    enabled: canSuggest,
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });
  return {
    suggestions: canSuggest ? (suggest.data ?? []) : [],
    suggesting: canSuggest && suggest.isFetching,
  };
}
