import * as React from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  garageCashflowCaseLookupApi,
  garageCashflowKeys,
  type GarageCashflowCaseOption,
} from "../../api";

const DEBOUNCE_MS = 300;

/** Tìm phiếu DV khi gõ (trễ 300 ms); giữ phiếu đã chọn trong danh sách để hiện nhãn. */
export function useGarageCashflowCasePicker(
  selected: GarageCashflowCaseOption | null,
  defaultSearch = "",
) {
  const [query, setQuery] = React.useState(defaultSearch);
  const [debounced, setDebounced] = React.useState(defaultSearch);
  React.useEffect(() => {
    const timer = setTimeout(() => setDebounced(query), DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [query]);

  const result = useQuery({
    queryKey: [...garageCashflowKeys.all, "case-lookup", debounced],
    queryFn: () => garageCashflowCaseLookupApi.search(debounced),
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
