import * as React from "react";
import {
  arrangeColumns,
  moveColumnKeys,
  type SheetGridLayout,
} from "../domain/rules/sheetLayout.rule";
import type { SheetGridColumn } from "../domain/types/sheetGrid.types";
import { readSheetMemory, writeSheetMemory } from "../utils/sheetMemory";

/** Cột ẩn giữ khóa cũ để người dùng không phải ẩn lại. */
const hiddenKey = (key: string) => `hidden.${key}`;
const layoutKey = (key: string) => `layout.${key}`;

const read = (key: string): SheetGridLayout => ({
  ...readSheetMemory<Omit<SheetGridLayout, "hidden">>(layoutKey(key), {}),
  hidden: readSheetMemory<string[]>(hiddenKey(key), []),
});

/** Thứ tự, ẩn hiện và số cột cố định theo từng sheet (`key`), nhớ trên máy của người dùng. */
export function useSheetGridLayout() {
  const [, redraw] = React.useReducer((n: number) => n + 1, 0);
  const save = (key: string, patch: SheetGridLayout) => {
    const { hidden, ...rest } = { ...read(key), ...patch };
    writeSheetMemory(hiddenKey(key), hidden);
    writeSheetMemory(layoutKey(key), rest);
    redraw();
  };
  const hide = (key: string, keys: string[]) =>
    save(key, { hidden: [...new Set([...(read(key).hidden ?? []), ...keys])] });
  /** Không truyền `keys` thì hiện lại tất cả. */
  const show = (key: string, keys?: string[]) =>
    save(key, {
      hidden: keys ? read(key).hidden?.filter((k) => !keys.includes(k)) : [],
    });
  return {
    of: (key: string, columns: SheetGridColumn[]) => {
      const layout = read(key);
      const arranged = arrangeColumns(columns, layout);
      return {
        ...arranged,
        customized:
          arranged.hidden.length > 0 ||
          layout.order !== undefined ||
          layout.pinned !== undefined,
      };
    },
    hide,
    show,
    toggle: (key: string, column: string) =>
      (read(key).hidden?.includes(column) ? show : hide)(key, [column]),
    reorder: (key: string, order: string[]) => save(key, { order }),
    move: (
      key: string,
      columns: SheetGridColumn[],
      keys: string[],
      before: string | null,
    ) =>
      save(key, {
        order: moveColumnKeys(
          arrangeColumns(columns, read(key)).ordered.map((c) => c.key),
          keys,
          before,
        ),
      }),
    /** Số cột đầu đứng yên; 0 là bỏ cố định. */
    pin: (key: string, pinned: number) => save(key, { pinned }),
    reset: (key: string) =>
      save(key, { order: undefined, pinned: undefined, hidden: [] }),
  };
}
