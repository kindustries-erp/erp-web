import { useCallback, useEffect, useState } from "react";
import type { V2OperatorFilter } from "@/v2/shared/types/v2-table";
import { useDebouncedValue } from "./V2ColumnHeaderFilter.field";
import {
  hasSameValues,
  syncAllMatching,
} from "./V2ColumnHeaderFilter.selection";
import type { V2ColumnHeaderFilterPanelProps } from "./V2ColumnHeaderFilter.type";

type DraftParams = Pick<
  V2ColumnHeaderFilterPanelProps,
  | "selected"
  | "search"
  | "operator"
  | "onSelectedChange"
  | "onSearchChange"
  | "onOperatorChange"
  | "onOptionsSearchChange"
  | "onClear"
  | "onClose"
  | "autoCommit"
>;

const sameOperator = (
  a: V2OperatorFilter | null,
  b: V2OperatorFilter | null,
): boolean => JSON.stringify(a) === JSON.stringify(b);

/**
 * Trạng thái chờ của popup filter giống V1: chọn xong mới commit khi bấm Áp dụng.
 * Khi `autoCommit = true` (dùng trong drawer lọc), mỗi thay đổi tự động commit lên draftState của drawer.
 */
export const useHeaderFilterDraft = (params: DraftParams) => {
  const {
    selected,
    search,
    operator,
    onOptionsSearchChange,
    onSelectedChange,
    onOperatorChange,
    onSearchChange,
    autoCommit = false,
  } = params;
  const [pendingSelected, setPendingSelectedState] = useState(selected);
  const [pendingOperator, setPendingOperatorState] =
    useState<V2OperatorFilter | null>(operator ?? null);
  const [draftSearch, setDraftSearch] = useState(search);
  const debouncedSearch = useDebouncedValue(draftSearch);

  useEffect(() => {
    setPendingSelectedState(selected);
  }, [selected]);

  useEffect(() => {
    setPendingOperatorState(operator ?? null);
  }, [operator]);

  useEffect(() => {
    setDraftSearch(search);
  }, [search]);

  useEffect(() => {
    onOptionsSearchChange?.(debouncedSearch);
  }, [debouncedSearch, onOptionsSearchChange]);

  useEffect(() => {
    if (!autoCommit) return;
    const trimmed = debouncedSearch.trim();
    if (trimmed !== search) onSearchChange(trimmed);
  }, [autoCommit, debouncedSearch, search, onSearchChange]);

  const setPendingSelected = useCallback(
    (next: string[]) => {
      setPendingSelectedState(next);
      if (autoCommit && !hasSameValues(next, selected)) {
        onSelectedChange(next);
      }
    },
    [autoCommit, selected, onSelectedChange],
  );

  const setPendingOperator = useCallback(
    (next: V2OperatorFilter | null) => {
      setPendingOperatorState(next);
      if (autoCommit && !sameOperator(next, operator ?? null)) {
        onOperatorChange(next);
      }
    },
    [autoCommit, operator, onOperatorChange],
  );

  useEffect(() => {
    const next = syncAllMatching(pendingSelected, draftSearch);
    if (next) setPendingSelected(next);
  }, [pendingSelected, draftSearch, setPendingSelected]);

  const apply = () => {
    const trimmed = draftSearch.trim();
    if (!hasSameValues(pendingSelected, selected)) {
      onSelectedChange(pendingSelected);
    }
    if (trimmed !== search) onSearchChange(trimmed);
    if (!sameOperator(pendingOperator, operator ?? null)) {
      onOperatorChange(pendingOperator);
    }
    params.onClose();
  };

  const clear = () => {
    params.onClear();
    if (autoCommit) {
      setPendingSelectedState([]);
      setPendingOperatorState(null);
      setDraftSearch("");
      return;
    }
    params.onClose();
  };

  return {
    pendingSelected,
    setPendingSelected,
    pendingOperator,
    setPendingOperator,
    draftSearch,
    setDraftSearch,
    apply,
    clear,
  };
};
