import * as React from "react";
import type { CellCoord } from "@/v2/core/spreadsheet-core";
import {
  pinnedOffsets,
  sheetWindow,
} from "../../../domain/rules/sheetGrid.rule";
import {
  clampSelection,
  selectionStats,
  singleCell,
} from "../../../domain/rules/sheetSelection.rule";
import type { SheetGridValue } from "../../../domain/types/sheetGrid.types";
import type {
  ReconciliationSheetGridProps,
  SheetGridActiveCell,
  SheetGridStep,
} from "./ReconciliationSheetGrid.type";
import { useSheetGridKeyboard } from "./useSheetGridKeyboard";
import {
  SHEET_ROW_HEIGHT,
  useSheetGridSelection,
} from "./useSheetGridSelection";

/** Khi chưa đo được khung (lần vẽ đầu). */
const FALLBACK_HEIGHT = 720;
const STEPS: Record<SheetGridStep, [number, number]> = {
  up: [-1, 0],
  down: [1, 0],
  left: [0, -1],
  right: [0, 1],
};

export function useReconciliationSheetGrid(
  props: ReconciliationSheetGridProps,
) {
  const { rows, columns, highlightRowId } = props;
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const [scrollTop, setScrollTop] = React.useState(0);
  const [height, setHeight] = React.useState(FALLBACK_HEIGHT);
  const [editing, setEditing] = React.useState<SheetGridActiveCell | null>(
    null,
  );
  const latest = React.useRef(props);
  React.useLayoutEffect(() => {
    latest.current = props;
  });
  const grid = useSheetGridSelection(latest, scrollRef);
  const { select, focusGrid } = grid;

  React.useEffect(() => {
    const el = scrollRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() =>
      setHeight(el.clientHeight || FALLBACK_HEIGHT),
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Chỉ cuộn khi đổi hàng đích, không cuộn lại mỗi lần số liệu tính lại.
  React.useEffect(() => {
    const index = highlightRowId
      ? latest.current.rows.findIndex((r) => r.id === highlightRowId)
      : -1;
    if (index < 0 || !scrollRef.current) return;
    scrollRef.current.scrollTop = Math.max(0, (index - 3) * SHEET_ROW_HEIGHT);
    select(singleCell({ row: index, col: 1 }), false);
    // Vừa nhảy sheet thì lưới cũ đã mất con trỏ: trả về lưới để dùng phím tiếp.
    if (document.activeElement === document.body) focusGrid();
  }, [highlightRowId, select, focusGrid]);

  const open = React.useCallback(
    ({ row, col }: CellCoord, initial?: string) => {
      const p = latest.current;
      const [target, column] = [p.rows[row], p.columns[col]];
      if (!target || !column) return;
      const cell = p.describeCell?.(target.id, column.key);
      if (cell?.editable && p.getEditor) {
        select(singleCell({ row, col }));
        setEditing({ rowId: target.id, key: column.key, initial });
      } else if (initial !== undefined) return;
      else if (cell?.link) p.onOpenLink?.(target.id, column.key);
      else if (cell?.removeLabel) p.onRemoveRow?.(target.id);
    },
    [select],
  );

  const finish = React.useCallback(() => {
    setEditing(null);
    // Đợi ô nhập mất đi rồi trả con trỏ về lưới; người dùng đã bấm sang chỗ khác thì thôi.
    requestAnimationFrame(() => {
      if (document.activeElement === document.body) focusGrid();
    });
  }, [focusGrid]);

  const actions = React.useMemo(
    () => ({
      commit: (
        rowId: string,
        key: string,
        value: SheetGridValue | undefined,
        next?: SheetGridStep,
      ) => {
        const from = grid.current.current?.start;
        if (value === undefined) latest.current.onEdit?.([], 1);
        else latest.current.onEdit?.([{ rowId, key, value }], 0);
        if (next && from) {
          const [dRow, dCol] = STEPS[next];
          select(singleCell({ row: from.row + dRow, col: from.col + dCol }));
        }
        finish();
      },
      cancel: finish,
    }),
    [finish, grid.current, select],
  );

  const selection = grid.selection
    ? clampSelection(grid.selection, rows.length, columns.length)
    : null;
  const keyboard = useSheetGridKeyboard({
    props,
    grid: { ...grid, selection },
    editing: editing !== null,
    onOpen: open,
  });

  return {
    scrollRef,
    selection,
    stats: React.useMemo(
      () =>
        grid.selection && rows.length
          ? selectionStats(
              { rows, columns },
              clampSelection(grid.selection, rows.length, columns.length),
            )
          : null,
      [grid.selection, rows, columns],
    ),
    window: sheetWindow(scrollTop, height, SHEET_ROW_HEIGHT, rows.length),
    offsets: React.useMemo(() => pinnedOffsets(columns), [columns]),
    editing,
    actions,
    handlers: {
      ...grid.pointer,
      ...keyboard,
      onScroll: (event: React.UIEvent<HTMLDivElement>) =>
        setScrollTop(event.currentTarget.scrollTop),
      onDoubleClick: (event: React.MouseEvent) => {
        const cell = grid.cellAt(event);
        const p = latest.current;
        if (
          cell &&
          p.describeCell?.(p.rows[cell.row].id, p.columns[cell.col].key)
            ?.editable
        ) {
          open(cell);
        }
      },
      onFocus: (event: React.FocusEvent) => {
        if (event.target === event.currentTarget && !grid.current.current) {
          select(singleCell({ row: 0, col: 0 }), false);
        }
      },
    },
  };
}

export type SheetGridActions = ReturnType<
  typeof useReconciliationSheetGrid
>["actions"];
