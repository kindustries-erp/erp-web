import type { SpreadsheetSheet } from "../domain/types/spreadsheet.types";

export type HiddenAxis = "row" | "col";

const listOf = (sheet: SpreadsheetSheet, axis: HiddenAxis) =>
  (axis === "row" ? sheet.hiddenRows : sheet.hiddenCols) ?? [];

/** Tập chỉ số đang ẩn tay của một trục. */
export function hiddenSet(
  sheet: Pick<SpreadsheetSheet, "hiddenRows" | "hiddenCols">,
  axis: HiddenAxis,
): Set<number> {
  return new Set((axis === "row" ? sheet.hiddenRows : sheet.hiddenCols) ?? []);
}

/**
 * Ẩn (`hide = true`) hoặc hiện các chỉ số trong [from, to] của một trục.
 * Không cho ẩn hết mọi dòng/cột (như Excel): khi đó giữ nguyên sheet.
 */
export function setHidden(
  sheet: SpreadsheetSheet,
  axis: HiddenAxis,
  from: number,
  to: number,
  hide: boolean,
): SpreadsheetSheet {
  const lo = Math.min(from, to);
  const hi = Math.max(from, to);
  const next = new Set(listOf(sheet, axis));
  for (let i = lo; i <= hi; i += 1) {
    if (hide) next.add(i);
    else next.delete(i);
  }
  const total = axis === "row" ? sheet.rowCount : sheet.colCount;
  if (next.size >= total) return sheet;
  const sorted = [...next].sort((a, b) => a - b);
  const value = sorted.length ? sorted : undefined;
  return axis === "row"
    ? { ...sheet, hiddenRows: value }
    : { ...sheet, hiddenCols: value };
}

/** Khối ẩn liền nhau chứa `index` ([đầu, cuối]); null nếu `index` không ẩn. */
export function hiddenBlockAt(
  hidden: Set<number>,
  index: number,
): [number, number] | null {
  if (!hidden.has(index)) return null;
  let lo = index;
  let hi = index;
  while (hidden.has(lo - 1)) lo -= 1;
  while (hidden.has(hi + 1)) hi += 1;
  return [lo, hi];
}

/**
 * Bước từ `from` theo `delta` (±1 hoặc 0 khi chỉ cần né ô ẩn) tới chỉ số không ẩn gần nhất,
 * trong [0, total). Không có thì đứng yên ở `from`.
 */
export function stepVisible(
  from: number,
  delta: number,
  total: number,
  isHidden: (i: number) => boolean,
): number {
  const dir = delta === 0 ? 1 : Math.sign(delta);
  let i = Math.max(0, Math.min(total - 1, from + delta));
  while (i >= 0 && i < total && isHidden(i)) i += dir;
  if (i >= 0 && i < total) return i;
  if (delta === 0) {
    i = from - 1;
    while (i >= 0 && isHidden(i)) i -= 1;
    if (i >= 0) return i;
  }
  return from;
}
