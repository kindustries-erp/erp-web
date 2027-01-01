import {
  useSheetGridLayout,
  type SheetGridColumn,
  type SheetGridLayoutActions,
} from "@/v2/core/reconciliation";
import type {
  GarageReconSheetKey,
  GarageReconWebSheet,
} from "../../domain/garageReconWeb.type";
import { toGridColumns } from "../../domain/garageReconWebSheet.rule";

const memoryKey = (sheet: GarageReconSheetKey) => `garage-recon.${sheet}`;

/** Cột của từng sheet theo cách người dùng đã xếp, và các lệnh đổi cách xếp của sheet đang xem. */
export function useGarageReconColumns(k: (key: string) => string) {
  const layout = useSheetGridLayout();
  const defaults = ({ key, columns }: GarageReconWebSheet): SheetGridColumn[] =>
    toGridColumns(key, columns, (c) => {
      if (c.key === "upload") return k("page.uploadColumn");
      if (c.signed) return k("page.diffColumn");
      return c.flow ? k(`page.flowColumns.${key}.${c.key}`) : c.header;
    });
  const columnsOf = (sheet: GarageReconWebSheet) => {
    const { ordered, ...rest } = layout.of(
      memoryKey(sheet.key),
      defaults(sheet),
    );
    return { all: ordered, ...rest };
  };
  return {
    columnsOf,
    actionsOf: (sheet: GarageReconWebSheet) => {
      const id = memoryKey(sheet.key);
      const { pinned, hidden, customized } = columnsOf(sheet);
      return {
        grid: {
          pinned,
          hasHidden: hidden.length > 0,
          onMove: (keys, before) =>
            layout.move(id, defaults(sheet), keys, before),
          onPin: (count) => layout.pin(id, count),
          onHide: (keys) => layout.hide(id, keys),
          onShowAll: () => layout.show(id),
        } satisfies SheetGridLayoutActions,
        button: {
          customized,
          onToggle: (key: string) => layout.toggle(id, key),
          onReorder: (keys: string[]) => layout.reorder(id, keys),
          onReset: () => layout.reset(id),
        },
      };
    },
  };
}
