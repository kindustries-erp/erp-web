import * as React from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  garageCashflowCaseLookupApi,
  garageCashflowKeys,
  type GarageCashflowCaseOption,
} from "../../api";

/** Tìm phiếu DV theo chữ gõ (`V2Combobox` đã trễ); giữ phiếu đã chọn để hiện nhãn. */
export function useGarageCashflowCasePicker(
  selected: GarageCashflowCaseOption | null,
  defaultSearch = "",
) {
  const [query, setQuery] = React.useState(defaultSearch);

  const result = useQuery({
    queryKey: [...garageCashflowKeys.all, "case-lookup", query],
    queryFn: () => garageCashflowCaseLookupApi.search(query),
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });

  const cases = React.useMemo(() => {
    const items = result.data ?? [];
    return selected && !items.some((c) => c.id === selected.id)
      ? [selected, ...items]
      : items;
  }, [result.data, selected]);

  return { cases, setQuery, loading: result.isFetching };
}
