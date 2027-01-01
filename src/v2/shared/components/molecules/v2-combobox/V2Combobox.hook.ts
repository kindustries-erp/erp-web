import { useCallback, useMemo, useState } from "react";
import type * as React from "react";
import { filterV2ComboboxOptions, nextEnabledIndex } from "./V2Combobox.helper";
import type { V2ComboboxOption } from "./V2Combobox.type";

interface UseV2ComboboxParams {
  options: V2ComboboxOption[];
  value: string | null;
  searchable: boolean;
  clientFilter?: boolean;
  onValueChange: (value: string | null) => void;
  onScrollBottom?: () => void;
  loading?: boolean;
  emptyLabel?: string;
  loadingText?: string;
  defaultOpen?: boolean;
  defaultSearch?: string;
}

export function useV2Combobox({
  options,
  value,
  searchable,
  clientFilter = true,
  onValueChange,
  onScrollBottom,
  loading,
  emptyLabel,
  loadingText,
  defaultOpen = false,
  defaultSearch = "",
}: UseV2ComboboxParams) {
  const [open, setOpenState] = useState(defaultOpen);
  const [query, setQueryState] = useState(defaultSearch);
  const [activeIndex, setActiveIndex] = useState(0);

  const filtered = useMemo(
    () =>
      filterV2ComboboxOptions(options, searchable && clientFilter ? query : ""),
    [options, query, searchable, clientFilter],
  );
  const selected = useMemo(
    () => options.find((option) => option.value === value) ?? null,
    [options, value],
  );

  const setOpen = useCallback(
    (next: boolean) => {
      setOpenState(next);
      setQueryState("");
      if (next) {
        const index = options.findIndex((option) => option.value === value);
        setActiveIndex(Math.max(0, index));
      }
    },
    [options, value],
  );

  const setQuery = useCallback((text: string) => {
    setQueryState(text);
    setActiveIndex(0);
  }, []);

  const select = useCallback(
    (option: V2ComboboxOption) => {
      if (option.disabled) return;
      onValueChange(option.value);
      setOpen(false);
    },
    [onValueChange, setOpen],
  );

  const onKeyDown = useCallback(
    (event: React.KeyboardEvent) => {
      if (event.key === "ArrowDown") {
        event.preventDefault();
        setActiveIndex((i) => nextEnabledIndex(filtered, i, 1));
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        setActiveIndex((i) => nextEnabledIndex(filtered, i, -1));
      } else if (event.key === "Enter") {
        event.preventDefault();
        const option = filtered[activeIndex];
        if (option) select(option);
      }
    },
    [filtered, activeIndex, select],
  );

  const onListScroll = useCallback(
    (e: React.UIEvent<HTMLUListElement>) => {
      if (!onScrollBottom || loading) return;
      const el = e.currentTarget;
      if (el.scrollHeight - el.scrollTop <= el.clientHeight + 15) {
        onScrollBottom();
      }
    },
    [onScrollBottom, loading],
  );

  const listProps = {
    options: filtered,
    value,
    activeIndex,
    loading: !!loading,
    emptyLabel: emptyLabel ?? "Không có kết quả",
    loadingText: loadingText ?? "Đang tìm...",
    onSelect: select,
    onHoverIndex: setActiveIndex,
    onScroll: onListScroll,
  };

  return {
    open,
    setOpen,
    query,
    setQuery,
    filtered,
    selected,
    activeIndex,
    setActiveIndex,
    select,
    onKeyDown,
    onListScroll,
    listProps,
  };
}
