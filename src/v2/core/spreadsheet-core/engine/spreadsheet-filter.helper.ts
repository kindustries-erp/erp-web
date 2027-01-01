import type { SpreadsheetSheet } from "../domain/types/spreadsheet.types";
import { formatCellAddress } from "./cell-address";

/** Sheet có đang bật bộ lọc cột (có dòng tiêu đề lọc và ít nhất một cột có điều kiện) không. */
export function hasActiveColumnFilters(sheet: SpreadsheetSheet): boolean {
  if (sheet.filterRow === undefined || sheet.filterRow === null) return false;
  return Object.values(sheet.columnFilters ?? {}).some(
    (allowed) => allowed && allowed.length > 0,
  );
}

/** Danh sách giá trị được giữ có thể dài hàng nghìn: tra bằng Set, nhớ theo chính mảng đó. */
const allowedSets = new WeakMap<string[], Set<string>>();
function allowedSet(allowed: string[]): Set<string> {
  let set = allowedSets.get(allowed);
  if (!set) {
    set = new Set(allowed);
    allowedSets.set(allowed, set);
  }
  return set;
}

/**
 * Dòng `row` có hiện khi lọc không. Dòng tiêu đề lọc và các dòng phía trên luôn hiện.
 * `getDisplay(addr)` trả chuỗi hiển thị của ô để so với giá trị được chọn trong bộ lọc.
 * Dùng chung cho lưới (ẩn dòng) và SUBTOTAL (bỏ dòng bị lọc).
 */
export function rowPassesFilters(
  sheet: SpreadsheetSheet,
  row: number,
  getDisplay: (addr: string) => string,
): boolean {
  const filterRow = sheet.filterRow;
  if (filterRow === undefined || filterRow === null || row <= filterRow) {
    return true;
  }
  if (
    sheet.filterRowEnd !== undefined &&
    sheet.filterRowEnd !== null &&
    row > sheet.filterRowEnd
  ) {
    return true;
  }
  for (const [colKey, allowed] of Object.entries(sheet.columnFilters ?? {})) {
    if (!allowed || allowed.length === 0) continue;
    const display = getDisplay(formatCellAddress(row, Number(colKey)));
    if (!allowedSet(allowed).has(display)) return false;
  }
  return true;
}
