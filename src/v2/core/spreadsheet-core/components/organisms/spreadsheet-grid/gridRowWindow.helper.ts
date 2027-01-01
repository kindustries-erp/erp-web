import type { SpreadsheetSheet } from "../../../model";

/** Chiều cao dòng mặc định và hàng chữ cột (`h-7`). */
export const GRID_ROW_HEIGHT = 28;
/** Ít hơn số này thì vẽ hết như cũ. */
export const VIRTUAL_MIN_ROWS = 150;
/** Số dòng vẽ dư mỗi phía; cửa sổ cũng chỉ đổi theo bội số này để cuộn không vẽ lại liên tục. */
export const OVERSCAN = 12;

/** Vị trí đầu của từng dòng đang hiện; phần tử cuối là tổng chiều cao. */
export function rowOffsets(
  rows: number[],
  heights: ReadonlyMap<number, number>,
): number[] {
  const offsets = [0];
  for (const row of rows) {
    offsets.push(
      offsets[offsets.length - 1] + (heights.get(row) ?? GRID_ROW_HEIGHT),
    );
  }
  return offsets;
}

/** Vị trí (trong `rows`) của dòng đang nằm ở độ cao `top`. */
export function indexAtOffset(offsets: number[], top: number): number {
  let low = 0;
  let high = Math.max(0, offsets.length - 2);
  while (low < high) {
    const mid = Math.ceil((low + high) / 2);
    if (offsets[mid] <= top) low = mid;
    else high = mid - 1;
  }
  return low;
}

export interface RowSpanRange {
  from: number;
  to: number;
}

/** Khoảng dòng thấy được, đã cộng phần dư và làm tròn. */
export function windowRange(
  offsets: number[],
  scrollTop: number,
  height: number,
): RowSpanRange {
  const last = offsets.length - 2;
  const snap = (n: number) => Math.floor(n / OVERSCAN) * OVERSCAN;
  return {
    from: Math.max(0, snap(indexAtOffset(offsets, scrollTop)) - OVERSCAN),
    to: Math.min(
      last,
      snap(indexAtOffset(offsets, scrollTop + height)) + 2 * OVERSCAN,
    ),
  };
}

/** Một dòng cần vẽ, hoặc khoảng trống thay cho các dòng không vẽ. */
export type GridRowItem =
  | { kind: "row"; row: number }
  | { kind: "gap"; before: number; height: number };

/**
 * Các dòng phải vẽ: phần đang thấy, dòng cố định, dòng đang sửa (giữ con trỏ khi cuộn đi xa), và trọn vùng gộp chạm vào
 * phần đó (nếu không `rowSpan` sẽ phủ sai chỗ).
 */
export function gridRowItems(params: {
  rows: number[];
  offsets: number[];
  range: RowSpanRange;
  sheet: Pick<SpreadsheetSheet, "freezeRow" | "merges">;
  editingRow: number | null;
}): GridRowItem[] {
  const { rows, offsets, range, sheet, editingRow } = params;
  const indexOf = new Map(rows.map((row, i) => [row, i]));
  const keep = new Set<number>();
  for (let i = range.from; i <= range.to; i += 1) keep.add(i);
  for (let i = 0; i < rows.length && rows[i] < (sheet.freezeRow ?? 0); i += 1)
    keep.add(i);
  const editing = editingRow === null ? undefined : indexOf.get(editingRow);
  if (editing !== undefined) keep.add(editing);

  const spans = (sheet.merges ?? [])
    .filter((m) => m.rowSpan > 1)
    .map((m) =>
      Array.from({ length: m.rowSpan }, (_, i) =>
        indexOf.get(m.row + i),
      ).filter((i): i is number => i !== undefined),
    );
  // Vùng gộp này kéo thêm dòng thì có thể chạm vùng gộp khác: lặp tới khi hết.
  for (let grew = true; grew; ) {
    const size = keep.size;
    for (const span of spans) {
      if (span.some((i) => keep.has(i))) span.forEach((i) => keep.add(i));
    }
    grew = keep.size > size;
  }

  const items: GridRowItem[] = [];
  let next = 0;
  const gapTo = (index: number) => {
    if (index > next)
      items.push({
        kind: "gap",
        before: index,
        height: offsets[index] - offsets[next],
      });
  };
  for (const index of [...keep].sort((a, b) => a - b)) {
    gapTo(index);
    items.push({ kind: "row", row: rows[index] });
    next = index + 1;
  }
  gapTo(rows.length);
  return items;
}
