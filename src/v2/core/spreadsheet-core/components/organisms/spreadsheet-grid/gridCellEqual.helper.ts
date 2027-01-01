import type { SpreadsheetGridCellProps } from "./SpreadsheetGridCell";

/** Đổi ở mọi lần gõ nhưng chỉ ô đang sửa và ô có nút lọc mới dùng tới. */
const SKIPPED = new Set<string>([
  "sheet",
  "evalMap",
  "editingValue",
  "caretPos",
  "editMode",
]);

/**
 * Ô có cần vẽ lại không. Hàm không được so: ô thường chỉ gắn hàm đọc trạng thái mới nhất của lưới
 * (`latest`), nên giữ hàm cũ vẫn đúng. Ô đang sửa và ô có nút lọc thì luôn vẽ lại.
 */
export function gridCellPropsEqual(
  prev: SpreadsheetGridCellProps,
  next: SpreadsheetGridCellProps,
): boolean {
  if (next.isEditing || prev.isEditing) return false;
  if (next.showFilterButton || prev.showFilterButton) return false;
  const keys = Object.keys(next) as (keyof SpreadsheetGridCellProps)[];
  return keys.every(
    (key) =>
      SKIPPED.has(key) ||
      prev[key] === next[key] ||
      (typeof prev[key] === "function" && typeof next[key] === "function"),
  );
}
