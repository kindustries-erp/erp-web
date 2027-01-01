import { describe, expect, it } from "vitest";
import {
  gridRowItems,
  indexAtOffset,
  rowOffsets,
  windowRange,
  type GridRowItem,
} from "./gridRowWindow.helper";

const rows = Array.from({ length: 10_000 }, (_, i) => i);
const flat = rowOffsets(rows, new Map());
const heightOf = (items: GridRowItem[]) =>
  items.reduce((sum, i) => sum + (i.kind === "gap" ? i.height : 28), 0);
const shown = (items: GridRowItem[]) =>
  items.flatMap((i) => (i.kind === "row" ? [i.row] : []));

describe("gridRowWindow", () => {
  it("tìm dòng theo độ cao, kể cả khi có dòng cao hơn thường", () => {
    expect(indexAtOffset(flat, 0)).toBe(0);
    expect(indexAtOffset(flat, 28 * 100 + 5)).toBe(100);
    expect(indexAtOffset(flat, 1e9)).toBe(9999);
    const tall = rowOffsets(rows, new Map([[2, 100]]));
    expect(indexAtOffset(tall, 28 * 2 + 99)).toBe(2);
    expect(indexAtOffset(tall, 28 * 2 + 100)).toBe(3);
  });

  it("chỉ vẽ phần đang thấy, tổng chiều cao không đổi", () => {
    const items = gridRowItems({
      rows,
      offsets: flat,
      range: windowRange(flat, 28 * 2500, 900),
      sheet: {},
      editingRow: null,
    });
    expect(shown(items).length).toBeLessThan(80);
    expect(shown(items)).toContain(2500);
    expect(shown(items)).toContain(2532);
    expect(heightOf(items)).toBe(10_000 * 28);
  });

  it("giữ dòng cố định, dòng đang sửa và trọn vùng gộp chạm khung", () => {
    const items = gridRowItems({
      rows,
      offsets: flat,
      range: { from: 100, to: 120 },
      sheet: {
        freezeRow: 2,
        merges: [
          { row: 90, col: 0, rowSpan: 15, colSpan: 1 },
          { row: 85, col: 2, rowSpan: 6, colSpan: 1 },
          { row: 300, col: 0, rowSpan: 3, colSpan: 1 },
        ],
      },
      editingRow: 4000,
    });
    const list = shown(items);
    expect(list.slice(0, 3)).toEqual([0, 1, 85]);
    expect(list).toContain(4000);
    expect(list).not.toContain(300);
    expect(heightOf(items)).toBe(10_000 * 28);
  });

  it("bảng đang lọc: chỉ tính dòng hiện", () => {
    const visible = rows.filter((r) => r % 2 === 0);
    const offsets = rowOffsets(visible, new Map());
    const items = gridRowItems({
      rows: visible,
      offsets,
      range: windowRange(offsets, 0, 280),
      sheet: {},
      editingRow: 3,
    });
    expect(shown(items).every((r) => r % 2 === 0)).toBe(true);
  });
});
