import type { SheetGridLayoutActions } from "../components/organisms/reconciliation-sheet-grid/ReconciliationSheetGrid.type";
import type { SheetGridColumn } from "../domain/types/sheetGrid.types";
import { useSheetGridLayout } from "./useSheetGridLayout";

interface SheetColumns {
  key: string;
  columns: SheetGridColumn[];
}

/** Cột của từng sheet theo cách người dùng đã xếp, và các lệnh đổi cách xếp. `memory`: tiền tố khóa nhớ của trang. */
export function useReconciliationColumns(memory: string) {
  const layout = useSheetGridLayout();
  const columnsOf = ({ key, columns }: SheetColumns) => {
    const { ordered, ...rest } = layout.of(`${memory}.${key}`, columns);
    return { all: ordered, ...rest };
  };
  return {
    columnsOf,
    actionsOf: (sheet: SheetColumns) => {
      const id = `${memory}.${sheet.key}`;
      const { pinned, hidden, customized } = columnsOf(sheet);
      return {
        grid: {
          pinned,
          hasHidden: hidden.length > 0,
          onMove: (keys, before) =>
            layout.move(id, sheet.columns, keys, before),
          onPin: (count) => layout.pin(id, sheet.columns, count),
          onHide: (keys) => layout.hide(id, sheet.columns, keys),
          onShowAll: () => layout.show(id, sheet.columns),
        } satisfies SheetGridLayoutActions,
        button: {
          customized,
          onToggle: (key: string) => layout.toggle(id, sheet.columns, key),
          onReorder: (keys: string[]) =>
            layout.reorder(id, sheet.columns, keys),
          onReset: () => layout.reset(id, sheet.columns),
        },
      };
    },
  };
}
