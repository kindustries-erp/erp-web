import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { NAME_SUGGEST_MIN_CHARS } from "@/v2/core/garage-customers";
import type { V2ComboboxOption } from "@/v2/shared/components";
import { useV2DebouncedValue } from "@/v2/shared/hooks/useV2DebouncedValue";
import { formatV2Phone } from "@/v2/shared/utils/v2Phone";
import type {
  GarageCasePlateLookup,
  GarageCasePlateSuggestion,
} from "../../../cases";
import { formatDayTime } from "../../../workshop";

const NONE: GarageCasePlateSuggestion[] = [];

/** Khách đã từng sửa chữa theo tên đang gõ; `lookup` trống (chưa gõ, đang sửa phiếu cũ) thì không gọi API. */
export function usePastCustomerSuggest(
  name: string,
  lookup?: GarageCasePlateLookup,
) {
  const q = useV2DebouncedValue(name.trim());
  const enabled = Boolean(lookup) && q.length >= NAME_SUGGEST_MIN_CHARS;
  const query = useQuery({
    queryKey: ["v2-garage-cases", "customer-suggest", q],
    queryFn: () => lookup?.suggestByCustomer(q) ?? NONE,
    enabled,
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });
  return {
    items: enabled ? (query.data ?? NONE) : NONE,
    pending: enabled && query.isPending,
    loading: enabled && query.isFetching,
  };
}

/** `Tên · Biển số`, dòng phụ là SĐT, mã phiếu, ngày và xe của lần gần nhất. */
export const pastCustomerOption = (
  s: GarageCasePlateSuggestion,
): V2ComboboxOption => ({
  value: s.caseId,
  label: [s.customerName, s.licensePlate].filter(Boolean).join(" · "),
  description: [
    s.customerPhone && formatV2Phone(s.customerPhone),
    s.caseCode,
    s.issuedAt && formatDayTime(s.issuedAt),
    [s.vehicleBrandName, s.vehicleModelName].filter(Boolean).join(" "),
  ]
    .filter(Boolean)
    .join(" · "),
});
