import * as React from "react";

export interface ImportRowSelection {
  /** Dòng đang chọn, chỉ gồm dòng còn trong danh sách */
  selected: number[];
  isSelected: (row: number) => boolean;
  toggle: (row: number, on: boolean) => void;
  setAll: (on: boolean) => void;
  clear: () => void;
  /** Trạng thái ô "chọn tất cả" */
  allState: boolean | "indeterminate";
}

/**
 * Chọn nhiều dòng trong một khu của màn review import. Dòng đã bị bỏ qua hoặc hết lỗi sau lần
 * kiểm tra lại không còn trong `rows` thì tự rơi khỏi lựa chọn.
 */
export function useImportRowSelection(rows: number[]): ImportRowSelection {
  const [picked, setPicked] = React.useState<ReadonlySet<number>>(new Set());
  const selected = React.useMemo(
    () => rows.filter((r) => picked.has(r)),
    [rows, picked],
  );

  const toggle = React.useCallback((row: number, on: boolean) => {
    setPicked((prev) => {
      const next = new Set(prev);
      if (on) next.add(row);
      else next.delete(row);
      return next;
    });
  }, []);

  const allState: boolean | "indeterminate" =
    selected.length === 0
      ? false
      : selected.length === rows.length
        ? true
        : "indeterminate";

  return {
    selected,
    isSelected: (row) => picked.has(row),
    toggle,
    setAll: (on) => setPicked(new Set(on ? rows : [])),
    clear: () => setPicked(new Set()),
    allState,
  };
}
