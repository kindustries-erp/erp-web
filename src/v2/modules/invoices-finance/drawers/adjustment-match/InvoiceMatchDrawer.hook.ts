import * as React from "react";
import { useMutation } from "@tanstack/react-query";
import type { InvoiceMatchInvoice } from "@/v2/core/invoices";
import { hasFlowErrors } from "@/v2/shared/api/flowResult";
import {
  invoiceAdjustmentMatchApi,
  MAX_MATCH_PAIRS,
  type InvoiceMatchScope,
} from "../../api/invoiceAdjustmentMatchApi";
import { useInvoiceAdjustmentMutations } from "../../api/mutations/useInvoiceAdjustmentMutations";
import { useMatchSuggestionsQuery } from "../../api/queries/useInvoiceAdjustmentQueries";
import {
  buildMatchRows,
  EMPTY_CHOICES,
  toMatchPairs,
  type MatchRow,
} from "./invoiceMatch.rule";

/** Chọn cặp → chạy thử trên server → ghép. Đổi lựa chọn phải xem trước lại. */
export function useInvoiceMatchDrawer(
  scope: InvoiceMatchScope,
  focusId?: string,
) {
  const suggestions = useMatchSuggestionsQuery(scope);
  const [choices, setChoices] = React.useState(EMPTY_CHOICES);
  const [picking, setPicking] = React.useState<MatchRow | null>(null);
  const preview = useMutation({
    mutationFn: invoiceAdjustmentMatchApi.preview,
  });
  const { matching, matchPairs } = useInvoiceAdjustmentMutations();

  const rows = React.useMemo(
    () => buildMatchRows(suggestions.data ?? [], choices, focusId),
    [suggestions.data, choices, focusId],
  );
  const pairs = toMatchPairs(rows);
  const selectable = rows.filter((row) => row.original);
  const overLimit = pairs.length > MAX_MATCH_PAIRS;

  const select = (ids: string[], on: boolean) =>
    setChoices((prev) => ({
      ...prev,
      selected: {
        ...prev.selected,
        ...Object.fromEntries(ids.map((id) => [id, on])),
      },
    }));

  return {
    rows,
    loading: suggestions.isPending,
    error: suggestions.error,
    count: pairs.length,
    overLimit,
    allSelected:
      pairs.length > 0 && pairs.length === selectable.length
        ? true
        : pairs.length > 0
          ? ("indeterminate" as const)
          : false,
    selectAll: (on: boolean) =>
      select(
        selectable.map((row) => row.id),
        on,
      ),
    toggle: (id: string, on: boolean) => select([id], on),
    picking,
    openPicker: setPicking,
    closePicker: () => setPicking(null),
    pickOriginal: (original: InvoiceMatchInvoice) => {
      if (!picking) return;
      const { id } = picking;
      setChoices((prev) => ({
        selected: { ...prev.selected, [id]: true },
        originals: { ...prev.originals, [id]: original },
      }));
      setPicking(null);
    },
    /** Có dữ liệu hoặc lỗi nghĩa là đang ở bước xem trước. */
    preview: {
      open: preview.isSuccess || preview.isError,
      loading: preview.isPending,
      error: preview.error,
      result: preview.data,
      start: () => preview.mutate(pairs),
      back: preview.reset,
    },
    matching,
    canSubmit:
      preview.isSuccess && !hasFlowErrors(preview.data.issues) && !matching,
    submit: async () => {
      if (!(await matchPairs(pairs))) return;
      preview.reset();
      setChoices(EMPTY_CHOICES);
    },
  };
}

export type InvoiceMatchDrawerState = ReturnType<typeof useInvoiceMatchDrawer>;
