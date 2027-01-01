import * as React from "react";
import type { CellCoord } from "@/v2/core/spreadsheet-core";
import { singleCell } from "../../../domain/rules/sheetSelection.rule";
import type { SheetGridValue } from "../../../domain/types/sheetGrid.types";
import type {
  ReconciliationSheetGridProps,
  SheetGridActiveCell,
  SheetGridStep,
} from "./ReconciliationSheetGrid.type";
import type { SheetGridSelection } from "./useSheetGridSelection";

const STEPS: Record<SheetGridStep, [number, number]> = {
  up: [-1, 0],
  down: [1, 0],
  left: [0, -1],
  right: [0, 1],
};

/** Mở ô để sửa ngay trong lưới, ghi rồi đi tới ô kế. */
export function useSheetGridEditing(
  latest: React.MutableRefObject<ReconciliationSheetGridProps>,
  grid: SheetGridSelection,
) {
  const { select, focusGrid, current } = grid;
  const [editing, setEditing] = React.useState<SheetGridActiveCell | null>(
    null,
  );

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
    [latest, select],
  );

  const finish = React.useCallback(() => {
    setEditing(null);
    // Đợi ô nhập mất đi rồi trả con trỏ về lưới; người dùng đã bấm sang chỗ khác thì thôi.
    requestAnimationFrame(() => {
      if (document.activeElement === document.body) focusGrid();
    });
  }, [focusGrid]);

  const move = React.useCallback(
    (step: SheetGridStep) => {
      const from = current.current?.start;
      if (!from) return;
      const [dRow, dCol] = STEPS[step];
      select(singleCell({ row: from.row + dRow, col: from.col + dCol }));
    },
    [current, select],
  );

  const actions = React.useMemo(
    () => ({
      commit: (
        rowId: string,
        key: string,
        value: SheetGridValue | undefined,
        next?: SheetGridStep,
      ) => {
        if (value === undefined) latest.current.onEdit?.([], 1);
        else latest.current.onEdit?.([{ rowId, key, value }], 0);
        if (next) move(next);
        finish();
      },
      cancel: finish,
    }),
    [finish, latest, move],
  );

  return { editing, setEditing, open, move, actions };
}

export type SheetGridActions = ReturnType<
  typeof useSheetGridEditing
>["actions"];
