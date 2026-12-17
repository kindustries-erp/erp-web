import * as React from "react";
import type { EmployeeImportOverrides } from "../api/dtos/employeeImport.dto";

const EMPTY: EmployeeImportOverrides = { cells: {}, skipRows: [] };

/** Khóa so sánh bản sửa (để biết đã kiểm tra lại sau lần sửa cuối chưa) */
const signature = (edits: EmployeeImportOverrides) => JSON.stringify(edits);

/**
 * Bản sửa người dùng nhập trong drawer import: giá trị ô theo dòng/cột và các dòng bỏ qua.
 * `dirty` = có thay đổi chưa gửi kiểm tra lại (`markChecked` sau mỗi lần dry-run thành công).
 */
export function useEmployeeImportEdits() {
  const [edits, setEdits] = React.useState<EmployeeImportOverrides>(EMPTY);
  const [checked, setChecked] = React.useState(signature(EMPTY));

  const editCell = (row: number, key: string, value: string) =>
    setEdits((prev) => ({
      ...prev,
      cells: {
        ...prev.cells,
        [row]: {
          ...prev.cells[row],
          [key]: value.trim() === "" ? null : value,
        },
      },
    }));

  const toggleSkip = (row: number) =>
    setEdits((prev) => ({
      ...prev,
      skipRows: prev.skipRows.includes(row)
        ? prev.skipRows.filter((r) => r !== row)
        : [...prev.skipRows, row].sort((a, b) => a - b),
    }));

  /** Bỏ qua (hoặc hoàn tác) nhiều dòng một lúc */
  const setSkipped = (rows: number[], skipped: boolean) =>
    setEdits((prev) => {
      const set = new Set(prev.skipRows);
      rows.forEach((r) => (skipped ? set.add(r) : set.delete(r)));
      return { ...prev, skipRows: [...set].sort((a, b) => a - b) };
    });

  /** Giá trị đang sửa của ô; `undefined` = chưa sửa (dùng giá trị trong file) */
  const cellValue = (row: number, key: string): string | null | undefined =>
    edits.cells[row]?.[key];

  const reset = () => {
    setEdits(EMPTY);
    setChecked(signature(EMPTY));
  };

  const editCount =
    Object.values(edits.cells).reduce(
      (sum, row) => sum + Object.keys(row).length,
      0,
    ) + edits.skipRows.length;

  return {
    edits,
    editCount,
    dirty: signature(edits) !== checked,
    editCell,
    toggleSkip,
    setSkipped,
    cellValue,
    isSkipped: (row: number) => edits.skipRows.includes(row),
    markChecked: (sent: EmployeeImportOverrides) => setChecked(signature(sent)),
    reset,
  };
}

export type EmployeeImportEdits = ReturnType<typeof useEmployeeImportEdits>;
