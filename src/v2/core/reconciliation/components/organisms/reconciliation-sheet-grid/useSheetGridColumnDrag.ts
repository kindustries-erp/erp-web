import * as React from "react";
import { normalizeSelectionRange } from "@/v2/core/spreadsheet-core";
import type { ReconciliationSheetGridProps } from "./ReconciliationSheetGrid.type";
import { hitRange, type SheetGridSelection } from "./useSheetGridSelection";

/** Nhích chuột ít hơn mức này thì vẫn là bấm chọn. */
const THRESHOLD = 5;
/** Kéo sát mép khung thì bảng tự cuộn. */
const EDGE = 48;
const SCROLL_STEP = 14;

/** Cột sẽ đứng ở khe `gap`: trước cột thứ `gap` đang hiện. */
export interface SheetGridColumnDrop {
  from: number;
  to: number;
  gap: number;
}

/** Kéo chữ cột đã chọn để đổi chỗ. Cột chưa chọn thì kéo vẫn là quét chọn nhiều cột. */
export function useSheetGridColumnDrag(
  latest: React.MutableRefObject<ReconciliationSheetGridProps>,
  scrollRef: React.RefObject<HTMLDivElement | null>,
  grid: SheetGridSelection,
) {
  const [drop, setDrop] = React.useState<SheetGridColumnDrop | null>(null);
  const stop = React.useRef<(() => void) | null>(null);
  React.useEffect(() => () => stop.current?.(), []);

  /** Khe gần con trỏ nhất; cột cố định nằm trên nên xét trước. */
  const gapAt = (x: number) => {
    const heads = [
      ...(scrollRef.current?.querySelectorAll<HTMLElement>(
        "[data-col-header]",
      ) ?? []),
    ];
    const over = heads.find((el) => {
      const { left, right } = el.getBoundingClientRect();
      return x >= left && x < right;
    });
    if (!over) return null;
    const { left, width } = over.getBoundingClientRect();
    return Number(over.dataset.colHeader) + (x > left + width / 2 ? 1 : 0);
  };

  const start = (event: React.MouseEvent, from: number, to: number) => {
    const startX = event.clientX;
    let current: SheetGridColumnDrop | null = null;
    const end = () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
      window.removeEventListener("keydown", onKey, true);
      stop.current = null;
      setDrop(null);
    };
    const onMove = (move: MouseEvent) => {
      if (!current && Math.abs(move.clientX - startX) < THRESHOLD) return;
      const el = scrollRef.current;
      if (el) {
        const box = el.getBoundingClientRect();
        if (move.clientX > box.right - EDGE) el.scrollLeft += SCROLL_STEP;
        else if (move.clientX < box.left + EDGE) el.scrollLeft -= SCROLL_STEP;
      }
      const gap = gapAt(move.clientX) ?? current?.gap ?? from;
      current = { from, to, gap };
      setDrop(current);
    };
    const onUp = () => {
      const moved = current;
      end();
      if (!moved) {
        // Chỉ bấm, không kéo: chọn lại đúng cột vừa bấm.
        const hit = grid.hitAt(event);
        if (hit) grid.select(hitRange("col", hit, hit), false);
        return;
      }
      const { gap } = moved;
      if (gap >= from && gap <= to + 1) return;
      const { columns, layout } = latest.current;
      layout?.onMove(
        columns.slice(from, to + 1).map((c) => c.key),
        columns[gap]?.key ?? null,
      );
      const first = gap > to ? gap - (to - from + 1) : gap;
      grid.select(
        hitRange(
          "col",
          { row: 0, col: first },
          { row: 0, col: first + to - from },
        ),
        false,
      );
    };
    const onKey = (key: KeyboardEvent) => {
      if (key.key !== "Escape") return;
      key.stopPropagation();
      end();
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    window.addEventListener("keydown", onKey, true);
    stop.current = end;
  };

  return {
    drop,
    /** `true`: đã nhận làm kéo cột, không chọn vùng nữa. */
    onMouseDown: (event: React.MouseEvent): boolean => {
      const { layout, rows } = latest.current;
      const range = grid.current.current;
      if (!layout || !range || event.button !== 0 || event.shiftKey) {
        return false;
      }
      const hit = grid.hitAt(event);
      const { minRow, maxRow, minCol, maxCol } = normalizeSelectionRange(range);
      const wholeColumns = minRow === 0 && maxRow === rows.length - 1;
      if (
        hit?.axis !== "col" ||
        !wholeColumns ||
        hit.col < minCol ||
        hit.col > maxCol
      ) {
        return false;
      }
      event.preventDefault();
      grid.focusGrid();
      start(event, minCol, maxCol);
      return true;
    },
  };
}
