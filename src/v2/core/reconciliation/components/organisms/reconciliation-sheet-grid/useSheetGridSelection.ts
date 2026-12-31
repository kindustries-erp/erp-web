import * as React from "react";
import type { CellCoord, SelectionRange } from "@/v2/core/spreadsheet-core";
import {
  clampSelection,
  singleCell,
} from "../../../domain/rules/sheetSelection.rule";
import type { ReconciliationSheetGridProps } from "./ReconciliationSheetGrid.type";

export const SHEET_ROW_HEIGHT = 34;

type Latest = React.MutableRefObject<ReconciliationSheetGridProps>;
type ScrollRef = React.RefObject<HTMLDivElement | null>;

/** Cuộn vừa đủ để ô không nằm dưới cột ghim, hàng dính trên hoặc ngoài khung. */
function revealCell(
  el: HTMLElement,
  { columns, totals }: ReconciliationSheetGridProps,
  { row, col }: CellCoord,
) {
  const head = ((totals?.length ?? 0) + 1) * SHEET_ROW_HEIGHT;
  const top = row * SHEET_ROW_HEIGHT;
  const overflowY = top + SHEET_ROW_HEIGHT + head - el.clientHeight;
  if (top < el.scrollTop) el.scrollTop = top;
  else if (overflowY > el.scrollTop) el.scrollTop = overflowY;

  if (!columns[col] || columns[col].pinned) return;
  const widthOf = (list: typeof columns) =>
    list.reduce((sum, c) => sum + c.width, 0);
  const left = widthOf(columns.slice(0, col));
  const pinned = widthOf(columns.filter((c) => c.pinned));
  const overflowX = left + columns[col].width - el.clientWidth;
  if (left - pinned < el.scrollLeft) el.scrollLeft = left - pinned;
  else if (overflowX > el.scrollLeft) el.scrollLeft = overflowX;
}

/** Vùng chọn của lưới theo chỉ số hàng, cột đang hiện; chọn bằng chuột: bấm, Shift+bấm, kéo. */
export function useSheetGridSelection(latest: Latest, scrollRef: ScrollRef) {
  const [selection, setSelection] = React.useState<SelectionRange | null>(null);
  const current = React.useRef<SelectionRange | null>(null);
  const dragging = React.useRef(false);

  const select = React.useCallback(
    (range: SelectionRange, reveal = true) => {
      const { rows, columns } = latest.current;
      if (!rows.length) return;
      const next = clampSelection(range, rows.length, columns.length);
      current.current = next;
      setSelection(next);
      if (reveal && scrollRef.current) {
        revealCell(scrollRef.current, latest.current, next.end);
      }
    },
    [latest, scrollRef],
  );
  const focusGrid = React.useCallback(
    () => scrollRef.current?.focus({ preventScroll: true }),
    [scrollRef],
  );

  React.useEffect(() => {
    const stop = () => {
      dragging.current = false;
    };
    window.addEventListener("mouseup", stop);
    return () => window.removeEventListener("mouseup", stop);
  }, []);

  /** Ô dưới con trỏ; bỏ qua popup (portal) và ô đang sửa. */
  const cellAt = (event: React.MouseEvent): CellCoord | null => {
    const target = event.target as HTMLElement;
    const td = target.closest<HTMLElement>("td[data-row]");
    if (!td || !scrollRef.current?.contains(td) || "editing" in td.dataset) {
      return null;
    }
    const { rows, columns } = latest.current;
    const row = rows.findIndex((r) => r.id === td.dataset.row);
    const col = columns.findIndex((c) => c.key === td.dataset.key);
    return row < 0 || col < 0 ? null : { row, col };
  };

  return {
    selection,
    current,
    select,
    focusGrid,
    cellAt,
    pointer: {
      onMouseDown: (event: React.MouseEvent) => {
        const cell = event.button === 0 ? cellAt(event) : null;
        if (!cell) return;
        // Giữ con trỏ ở lưới, không bôi đen chữ; nút trong ô vẫn nhận `click`.
        event.preventDefault();
        focusGrid();
        dragging.current = true;
        const start = event.shiftKey ? current.current?.start : undefined;
        // Không cuộn lúc bấm: ô chạy khỏi con trỏ thì bấm đúp trượt sang ô khác.
        select(start ? { start, end: cell } : singleCell(cell), false);
      },
      onMouseOver: (event: React.MouseEvent) => {
        const cell = dragging.current ? cellAt(event) : null;
        const start = current.current?.start;
        if (cell && start) select({ start, end: cell });
      },
    },
  };
}

export type SheetGridSelection = ReturnType<typeof useSheetGridSelection>;
