import * as React from "react";
import {
  arrangeColumns,
  hiddenByDefault,
  moveColumnKeys,
  type SheetGridLayout,
} from "../domain/rules/sheetLayout.rule";
import type { SheetGridColumn } from "../domain/types/sheetGrid.types";
import { readSheetMemory, writeSheetMemory } from "../utils/sheetMemory";

/** Khóa mới khi các cột điền được gom lại: thứ tự cũ bỏ một lần, cột đã ẩn thì giữ. */
const layoutKey = (key: string) => `layout2.${key}`;
const oldHiddenKey = (key: string) => `hidden.${key}`;

type Columns = SheetGridColumn[];

function read(key: string, columns: Columns): SheetGridLayout {
  const saved = readSheetMemory<SheetGridLayout>(layoutKey(key), {});
  if (saved.hidden) return saved;
  const before = readSheetMemory<string[]>(oldHiddenKey(key), []);
  return { ...saved, hidden: [...before, ...hiddenByDefault(columns)] };
}

/** Thứ tự, ẩn hiện và số cột cố định theo từng sheet (`key`), nhớ trên máy của người dùng. */
export function useSheetGridLayout() {
  const [, redraw] = React.useReducer((n: number) => n + 1, 0);
  const save = (key: string, columns: Columns, patch: SheetGridLayout) => {
    writeSheetMemory(layoutKey(key), { ...read(key, columns), ...patch });
    redraw();
  };
  const hide = (key: string, columns: Columns, keys: string[]) =>
    save(key, columns, {
      hidden: [...new Set([...read(key, columns).hidden!, ...keys])],
    });
  /** Không truyền `keys` thì hiện lại tất cả. */
  const show = (key: string, columns: Columns, keys?: string[]) =>
    save(key, columns, {
      hidden: keys
        ? read(key, columns).hidden!.filter((k) => !keys.includes(k))
        : [],
    });
  return {
    of: (key: string, columns: Columns) => {
      const layout = read(key, columns);
      const arranged = arrangeColumns(columns, layout);
      const defaults = hiddenByDefault(columns);
      return {
        ...arranged,
        customized:
          arranged.hidden.length !== defaults.length ||
          arranged.hidden.some((c) => !defaults.includes(c.key)) ||
          layout.order !== undefined ||
          layout.pinned !== undefined,
      };
    },
    hide,
    show,
    toggle: (key: string, columns: Columns, column: string) =>
      (read(key, columns).hidden!.includes(column) ? show : hide)(
        key,
        columns,
        [column],
      ),
    reorder: (key: string, columns: Columns, order: string[]) =>
      save(key, columns, { order }),
    move: (
      key: string,
      columns: Columns,
      keys: string[],
      before: string | null,
    ) =>
      save(key, columns, {
        order: moveColumnKeys(
          arrangeColumns(columns, read(key, columns)).ordered.map((c) => c.key),
          keys,
          before,
        ),
      }),
    /** Số cột đầu đứng yên; 0 là bỏ cố định. */
    pin: (key: string, columns: Columns, pinned: number) =>
      save(key, columns, { pinned }),
    reset: (key: string, columns: Columns) =>
      save(key, columns, {
        order: undefined,
        pinned: undefined,
        hidden: hiddenByDefault(columns),
      }),
  };
}
