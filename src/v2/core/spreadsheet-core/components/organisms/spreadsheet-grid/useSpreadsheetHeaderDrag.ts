import * as React from "react";
import {
  normalizeSelectionRange,
  parseCellAddress,
  type SelectionRange,
  type SpreadsheetSheet,
} from "../../../model";

export type HeaderAxis = "row" | "col";

/** Vạch báo chỗ thả: chèn khối trước dòng/cột `at` (bằng tổng số thì là cuối bảng). */
export interface HeaderDropIndicator {
  axis: HeaderAxis;
  at: number;
}

export interface UseSpreadsheetHeaderDragParams {
  sheet: Pick<SpreadsheetSheet, "rowCount" | "colCount">;
  selection: SelectionRange;
  disabled?: boolean;
  onSelect: (range: SelectionRange) => void;
  onMoveRows?: (to: number) => void;
  onMoveCols?: (to: number) => void;
}

/** Chỉ số dòng/cột dưới con trỏ, đọc từ header hoặc ô; `after` = nửa sau (dưới/phải). */
function readTarget(
  ev: MouseEvent,
  axis: HeaderAxis,
): { index: number; after: boolean } | null {
  const el = ev.target instanceof Element ? ev.target : null;
  if (!el) return null;
  const header = el.closest<HTMLElement>(
    axis === "row" ? "[data-row-header]" : "[data-col-header]",
  );
  let index: number | null = null;
  let box: Element | null = header;
  if (header) {
    index = Number(
      axis === "row" ? header.dataset.rowHeader : header.dataset.colHeader,
    );
  } else {
    const cell = el.closest<HTMLElement>("[data-cell]");
    const coord = cell?.dataset.cell
      ? parseCellAddress(cell.dataset.cell)
      : null;
    if (coord) index = axis === "row" ? coord.row : coord.col;
    box = cell ?? null;
  }
  if (index === null || Number.isNaN(index) || !box) return null;
  const rect = box.getBoundingClientRect();
  const after =
    axis === "row"
      ? ev.clientY > rect.top + rect.height / 2
      : ev.clientX > rect.left + rect.width / 2;
  return { index, after };
}

/**
 * Chuột trên số dòng / chữ cột: click chọn cả dòng/cột (Shift mở rộng, kéo để chọn nhiều);
 * nhấn vào khối đang chọn trọn rồi kéo thì dời khối (thả gọi `onMoveRows`/`onMoveCols`). Esc hủy.
 */
export function useSpreadsheetHeaderDrag(
  params: UseSpreadsheetHeaderDragParams,
) {
  const [drop, setDrop] = React.useState<HeaderDropIndicator | null>(null);
  const latest = React.useRef(params);
  latest.current = params;

  const fullRange = React.useCallback(
    (axis: HeaderAxis, from: number, to: number): SelectionRange => {
      const { rowCount, colCount } = latest.current.sheet;
      return axis === "row"
        ? { start: { row: from, col: 0 }, end: { row: to, col: colCount - 1 } }
        : { start: { row: 0, col: from }, end: { row: rowCount - 1, col: to } };
    },
    [],
  );

  const start = React.useCallback(
    (axis: HeaderAxis, index: number, e: React.MouseEvent) => {
      const p = latest.current;
      if (e.button !== 0 || p.disabled) return;
      e.preventDefault();
      // preventDefault chặn focus mặc định: giữ focus ở lưới để phím tắt (Ctrl+9…) chạy.
      const target0 = e.currentTarget as HTMLElement | null;
      target0
        ?.closest?.<HTMLElement>("[data-spreadsheet-grid]")
        ?.focus({ preventScroll: true });
      const n = normalizeSelectionRange(p.selection);
      const isRow = axis === "row";
      const whole = isRow
        ? n.minCol === 0 && n.maxCol === p.sheet.colCount - 1
        : n.minRow === 0 && n.maxRow === p.sheet.rowCount - 1;
      const [lo, hi] = isRow ? [n.minRow, n.maxRow] : [n.minCol, n.maxCol];
      const onMove = isRow ? p.onMoveRows : p.onMoveCols;
      const dragging = whole && index >= lo && index <= hi && !e.shiftKey;

      if (!dragging || !onMove) {
        const anchor = e.shiftKey
          ? isRow
            ? p.selection.start.row
            : p.selection.start.col
          : index;
        p.onSelect(fullRange(axis, anchor, index));
      }
      let target: number | null = null;
      const onMouseMove = (ev: MouseEvent) => {
        const hit = readTarget(ev, axis);
        if (!hit) return;
        if (dragging && onMove) {
          const at = hit.index + (hit.after ? 1 : 0);
          target = at < lo || at > hi + 1 ? at : null;
          setDrop(target === null ? null : { axis, at: target });
        } else {
          const anchor = e.shiftKey
            ? isRow
              ? latest.current.selection.start.row
              : latest.current.selection.start.col
            : index;
          latest.current.onSelect(fullRange(axis, anchor, hit.index));
        }
      };
      const stop = () => {
        window.removeEventListener("mousemove", onMouseMove);
        window.removeEventListener("mouseup", onMouseUp);
        window.removeEventListener("keydown", onKey);
        setDrop(null);
      };
      const onMouseUp = () => {
        stop();
        if (dragging && onMove && target !== null) onMove(target);
      };
      const onKey = (ev: KeyboardEvent) => {
        if (ev.key !== "Escape") return;
        target = null;
        stop();
      };
      window.addEventListener("mousemove", onMouseMove);
      window.addEventListener("mouseup", onMouseUp);
      window.addEventListener("keydown", onKey);
    },
    [fullRange],
  );

  return {
    drop,
    startRowHeader: (row: number, e: React.MouseEvent) => start("row", row, e),
    startColHeader: (col: number, e: React.MouseEvent) => start("col", col, e),
  };
}
