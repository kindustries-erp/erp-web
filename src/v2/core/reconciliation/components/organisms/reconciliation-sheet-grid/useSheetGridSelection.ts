import * as React from "react";
import type { CellCoord, SelectionRange } from "@/v2/core/spreadsheet-core";
import { clampSelection } from "../../../domain/rules/sheetSelection.rule";
import type { ReconciliationSheetGridProps } from "./ReconciliationSheetGrid.type";
import { ROW_NUMBER_WIDTH, SHEET_ROW_HEIGHT } from "./sheetGridMetrics";

type Latest = React.MutableRefObject<ReconciliationSheetGridProps>;
type ScrollRef = React.RefObject<HTMLDivElement | null>;
/** Bấm vào ô, chữ cột (cả cột), số dòng (cả dòng) hay góc trên trái (cả bảng). */
type HitAxis = "cell" | "col" | "row" | "all";
export interface SheetGridHit extends CellCoord {
  axis: HitAxis;
}

/** Hàng chữ cột và hàng tên cột luôn có, cộng dải khu vực (sheet điền) và các hàng tổng. */
const HEAD_ROWS = 2;

/** Cuộn vừa đủ để ô không nằm dưới cột ghim, hàng dính trên hoặc ngoài khung. */
function revealCell(
  el: HTMLElement,
  { columns, totals }: ReconciliationSheetGridProps,
  { row, col }: CellCoord,
  offsets: Record<string, number>,
) {
  const zoneRows = columns[0]?.zone ? 1 : 0;
  const head =
    ((totals?.length ?? 0) + HEAD_ROWS + zoneRows) * SHEET_ROW_HEIGHT;
  const top = row * SHEET_ROW_HEIGHT;
  const overflowY = top + SHEET_ROW_HEIGHT + head - el.clientHeight;
  if (top < el.scrollTop) el.scrollTop = top;
  else if (overflowY > el.scrollTop) el.scrollTop = overflowY;

  if (!columns[col] || columns[col].key in offsets) return;
  const widthOf = (list: typeof columns) =>
    list.reduce((sum, c) => sum + c.width, 0);
  const left = widthOf(columns.slice(0, col));
  const pinned = widthOf(columns.filter((c) => c.key in offsets));
  const overflowX =
    ROW_NUMBER_WIDTH + left + columns[col].width - el.clientWidth;
  if (left - pinned < el.scrollLeft) el.scrollLeft = left - pinned;
  else if (overflowX > el.scrollLeft) el.scrollLeft = overflowX;
}

/** Vùng chọn khi bắt đầu ở `from` và đang ở `to`. Số quá mép được `clampSelection` kéo về. */
export function hitRange(
  axis: HitAxis,
  from: CellCoord,
  to: CellCoord,
): SelectionRange {
  const [top, left] = [
    axis === "col" || axis === "all",
    axis === "row" || axis === "all",
  ];
  return {
    start: { row: top ? 0 : from.row, col: left ? 0 : from.col },
    end: { row: top ? Infinity : to.row, col: left ? Infinity : to.col },
  };
}

/** Vùng chọn của lưới theo chỉ số hàng, cột đang hiện; chọn bằng chuột: bấm, Shift+bấm, kéo. */
export function useSheetGridSelection(
  latest: Latest,
  scrollRef: ScrollRef,
  /** Cột đang thật sự cố định. */
  offsets: React.MutableRefObject<Record<string, number>>,
) {
  const [selection, setSelection] = React.useState<SelectionRange | null>(null);
  const current = React.useRef<SelectionRange | null>(null);
  const dragging = React.useRef<HitAxis | null>(null);

  const select = React.useCallback(
    (range: SelectionRange, reveal = true) => {
      const { rows, columns } = latest.current;
      if (!rows.length) return;
      const next = clampSelection(range, rows.length, columns.length);
      current.current = next;
      setSelection(next);
      if (reveal && scrollRef.current) {
        revealCell(
          scrollRef.current,
          latest.current,
          next.end,
          offsets.current,
        );
      }
    },
    [latest, scrollRef, offsets],
  );
  const reset = React.useCallback(() => {
    current.current = null;
    setSelection(null);
  }, []);
  const focusGrid = React.useCallback(
    () => scrollRef.current?.focus({ preventScroll: true }),
    [scrollRef],
  );

  React.useEffect(() => {
    const stop = () => {
      dragging.current = null;
    };
    window.addEventListener("mouseup", stop);
    return () => window.removeEventListener("mouseup", stop);
  }, []);

  /** Chỗ dưới con trỏ; bỏ qua popup (portal) và ô đang sửa. */
  const hitAt = (event: React.MouseEvent): SheetGridHit | null => {
    const el = (event.target as HTMLElement).closest<HTMLElement>(
      "td[data-row], [data-col-header], [data-row-header], [data-sheet-corner]",
    );
    if (!el || !scrollRef.current?.contains(el) || "editing" in el.dataset) {
      return null;
    }
    const { colHeader, rowHeader, row: rowId, key } = el.dataset;
    if (colHeader) return { axis: "col", row: 0, col: Number(colHeader) };
    if (rowHeader) return { axis: "row", row: Number(rowHeader), col: 0 };
    if (!rowId) return { axis: "all", row: 0, col: 0 };
    const row = latest.current.rows.findIndex((r) => r.id === rowId);
    const col = latest.current.columns.findIndex((c) => c.key === key);
    return row < 0 || col < 0 ? null : { axis: "cell", row, col };
  };

  return {
    selection,
    current,
    select,
    reset,
    focusGrid,
    hitAt,
    pointer: {
      onMouseDown: (event: React.MouseEvent) => {
        const hit = event.button === 0 ? hitAt(event) : null;
        if (!hit) return;
        // Giữ con trỏ ở lưới, không bôi đen chữ; nút trong ô vẫn nhận `click`.
        event.preventDefault();
        focusGrid();
        dragging.current = hit.axis;
        const from = event.shiftKey ? current.current?.start : undefined;
        // Không cuộn lúc bấm: ô chạy khỏi con trỏ thì bấm đúp trượt sang ô khác.
        select(hitRange(hit.axis, from ?? hit, hit), false);
      },
      onMouseOver: (event: React.MouseEvent) => {
        const axis = dragging.current;
        const hit = axis && axis !== "all" ? hitAt(event) : null;
        const start = current.current?.start;
        if (axis && hit && start) select(hitRange(axis, start, hit), false);
      },
    },
  };
}

export type SheetGridSelection = ReturnType<typeof useSheetGridSelection>;
