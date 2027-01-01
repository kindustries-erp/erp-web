import * as React from "react";
import type { CellCoord, SelectionRange } from "@/v2/core/spreadsheet-core";
import {
  planClear,
  planFill,
  planFillTo,
  planInput,
  planPaste,
  selectionToText,
  type SheetEditPlan,
} from "../../../domain/rules/sheetSelection.rule";
import type { ReconciliationSheetGridProps } from "./ReconciliationSheetGrid.type";

/** Các lệnh ghi lên vùng chọn, dùng chung cho phím, chuột phải, nút kéo và thanh nhập. */
export function useSheetGridEdits(
  props: ReconciliationSheetGridProps,
  selection: SelectionRange,
  select: (range: SelectionRange, reveal?: boolean) => void,
) {
  /** Lần chép gần nhất trong lưới, cho mục Dán của menu khi trình duyệt không cho đọc clipboard. */
  const copied = React.useRef<string | null>(null);
  const run = ({ edits, skipped }: SheetEditPlan) => {
    if (edits.length || skipped) props.onEdit?.(edits, skipped);
  };
  return {
    copied,
    copyText: () => {
      copied.current = selectionToText(props, selection);
      return copied.current;
    },
    clear: () => run(planClear(props, selection)),
    paste: (text: string) => {
      const { range, ...plan } = planPaste(props, selection, text);
      run(plan);
      select(range, false);
    },
    fill: (direction: "down" | "right") =>
      run(planFill(props, selection, direction)),
    fillTo: (target: SelectionRange) => {
      run(planFillTo(props, selection, target));
      select(target, false);
    },
    input: (cell: CellCoord, raw: string) => run(planInput(props, cell, raw)),
  };
}

export type SheetGridEdits = ReturnType<typeof useSheetGridEdits>;
