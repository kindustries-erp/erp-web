import * as React from "react";
import type { SheetGridColumn } from "../domain/types/sheetGrid.types";
import { readSheetMemory, writeSheetMemory } from "../utils/sheetMemory";

const memoryKey = (key: string) => `hidden.${key}`;

/** Cột đang ẩn của một sheet, không tính cột bắt buộc. */
const readHidden = (key: string, columns: SheetGridColumn[]) => {
  const saved = new Set(readSheetMemory<string[]>(memoryKey(key), []));
  return columns.filter((c) => !c.required && saved.has(c.key));
};

/** Bỏ cột đang ẩn; cột còn lại giữ chữ A, B, C theo vị trí gốc. */
const withoutHidden = (columns: SheetGridColumn[], hidden: SheetGridColumn[]) =>
  columns
    .map((c, position) => ({ ...c, position }))
    .filter((c) => !hidden.some((h) => h.key === c.key));

/** Ẩn, hiện cột theo từng sheet (`key`), nhớ trên máy của người dùng. */
export function useSheetGridHidden() {
  const [, redraw] = React.useReducer((n: number) => n + 1, 0);
  const save = (key: string, keys: string[]) => {
    writeSheetMemory(memoryKey(key), keys);
    redraw();
  };
  return {
    of: (key: string, columns: SheetGridColumn[]) => {
      const hidden = readHidden(key, columns);
      return { hidden, visible: withoutHidden(columns, hidden) };
    },
    hide: (key: string, keys: string[]) =>
      save(key, [
        ...new Set([...readSheetMemory<string[]>(memoryKey(key), []), ...keys]),
      ]),
    /** Không truyền `keys` thì hiện lại tất cả. */
    show: (key: string, keys?: string[]) =>
      save(
        key,
        keys
          ? readSheetMemory<string[]>(memoryKey(key), []).filter(
              (k) => !keys.includes(k),
            )
          : [],
      ),
  };
}
