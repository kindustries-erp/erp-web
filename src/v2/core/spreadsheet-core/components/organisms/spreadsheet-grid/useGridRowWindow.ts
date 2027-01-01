import * as React from "react";
import type { SpreadsheetSheet } from "../../../model";
import {
  GRID_ROW_HEIGHT,
  VIRTUAL_MIN_ROWS,
  gridRowItems,
  rowOffsets,
  windowRange,
  type GridRowItem,
} from "./gridRowWindow.helper";

/** Khi chưa đo được khung (lần vẽ đầu). */
const FALLBACK_HEIGHT = 900;

export interface UseGridRowWindowParams {
  gridRef: React.RefObject<HTMLDivElement | null>;
  sheet: SpreadsheetSheet;
  visibleRows?: Set<number> | null;
  editingRow: number | null;
}

/** Bảng dài chỉ vẽ dòng đang thấy. Dòng cao hơn thường (xuống dòng, chữ lớn) được đo lại sau khi vẽ. */
export function useGridRowWindow({
  gridRef,
  sheet,
  visibleRows,
  editingRow,
}: UseGridRowWindowParams) {
  const [view, setView] = React.useState({ top: 0, height: FALLBACK_HEIGHT });
  const [measured, setMeasured] = React.useState<{
    sheetId: string;
    heights: ReadonlyMap<number, number>;
  }>({ sheetId: sheet.id, heights: new Map() });
  const rows = React.useMemo(
    () =>
      Array.from({ length: sheet.rowCount }, (_, i) => i).filter(
        (row) => !visibleRows || visibleRows.has(row),
      ),
    [sheet.rowCount, visibleRows],
  );
  const enabled = rows.length > VIRTUAL_MIN_ROWS;
  const heights = React.useMemo(
    () => (measured.sheetId === sheet.id ? measured.heights : new Map()),
    [measured, sheet.id],
  );
  const offsets = React.useMemo(
    () => (enabled ? rowOffsets(rows, heights) : []),
    [enabled, rows, heights],
  );
  const { from, to } = enabled
    ? windowRange(offsets, view.top, view.height)
    : { from: 0, to: rows.length - 1 };

  const items = React.useMemo<GridRowItem[]>(
    () =>
      enabled
        ? gridRowItems({
            rows,
            offsets,
            range: { from, to },
            sheet: { freezeRow: sheet.freezeRow, merges: sheet.merges },
            editingRow,
          })
        : rows.map((row) => ({ kind: "row", row })),
    [
      enabled,
      rows,
      offsets,
      from,
      to,
      sheet.freezeRow,
      sheet.merges,
      editingRow,
    ],
  );

  const latest = React.useRef({ enabled, rows, offsets });
  React.useLayoutEffect(() => {
    latest.current = { enabled, rows, offsets };
  });

  /** Chỉ đổi state khi cửa sổ dòng thật sự đổi. */
  const sync = React.useCallback(() => {
    const el = gridRef.current;
    if (!el || !latest.current.enabled) return;
    const next = {
      top: el.scrollTop,
      height: el.clientHeight || FALLBACK_HEIGHT,
    };
    setView((current) => {
      const at = latest.current.offsets;
      const a = windowRange(at, current.top, current.height);
      const b = windowRange(at, next.top, next.height);
      return a.from === b.from && a.to === b.to ? current : next;
    });
  }, [gridRef]);

  React.useEffect(() => {
    sync();
    const el = gridRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(sync);
    observer.observe(el);
    return () => observer.disconnect();
  }, [enabled, gridRef, sheet.id, sync]);

  React.useLayoutEffect(() => {
    if (!enabled || !gridRef.current) return;
    const changed = new Map<number, number>();
    for (const el of gridRef.current.querySelectorAll<HTMLElement>(
      "tr[data-grid-row]",
    )) {
      const row = Number(el.dataset.gridRow);
      const height = el.offsetHeight;
      if (height && height !== (heights.get(row) ?? GRID_ROW_HEIGHT))
        changed.set(row, height);
    }
    if (changed.size) {
      setMeasured({
        sheetId: sheet.id,
        heights: new Map([...heights, ...changed]),
      });
    }
  }, [enabled, gridRef, heights, items, sheet.cells, sheet.id]);

  /** Dòng chưa được vẽ thì cuộn tới để nó được vẽ. */
  const scrollToRow = React.useCallback(
    (row: number) => {
      const el = gridRef.current;
      const { enabled: on, rows: list, offsets: at } = latest.current;
      const index = on ? list.indexOf(row) : -1;
      if (!el || index < 0) return;
      const below = at[index] > el.scrollTop;
      el.scrollTop = below
        ? at[index + 1] + GRID_ROW_HEIGHT - el.clientHeight
        : at[index];
      sync();
    },
    [gridRef, sync],
  );

  return { items, onScroll: sync, scrollToRow };
}
