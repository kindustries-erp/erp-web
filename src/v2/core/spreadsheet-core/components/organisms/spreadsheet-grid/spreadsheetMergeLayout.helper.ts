import { formatCellAddress, type SpreadsheetSheet } from "../../../model";

/** Ô vẽ đại diện cho một vùng gộp: ô thật (anchor), span đã trừ dòng/cột không hiện. */
export interface MergeCellLayout {
  anchorRow: number;
  anchorCol: number;
  /** Ô cuối (dưới-phải) của vùng gộp, chỉ số thật. */
  endRow: number;
  endCol: number;
  rowSpan: number;
  colSpan: number;
  /** Tổng độ rộng các cột đang hiện của vùng gộp (px). */
  width: number;
}

export interface MergeLayout {
  /** Theo địa chỉ ô được vẽ (dòng/cột hiện đầu tiên của vùng gộp). */
  anchors: Map<string, MergeCellLayout>;
  /** Ô bị vùng gộp phủ: không vẽ `<td>`. */
  covered: Set<string>;
}

const range = (from: number, len: number) =>
  Array.from({ length: len }, (_, i) => from + i);

/** Bố cục ô gộp cho lưới: ô vẽ đầu tiên giữ rowSpan/colSpan, các ô còn lại bị phủ. */
export function buildMergeLayout(
  sheet: SpreadsheetSheet,
  isRowShown: (row: number) => boolean,
  hiddenCols: Set<number>,
  colWidth: (col: number) => number,
): MergeLayout {
  const anchors = new Map<string, MergeCellLayout>();
  const covered = new Set<string>();
  for (const m of sheet.merges ?? []) {
    const rows = range(m.row, m.rowSpan).filter(isRowShown);
    const cols = range(m.col, m.colSpan).filter((c) => !hiddenCols.has(c));
    for (const r of range(m.row, m.rowSpan))
      for (const c of range(m.col, m.colSpan))
        covered.add(formatCellAddress(r, c));
    if (!rows.length || !cols.length) continue;
    const at = formatCellAddress(rows[0], cols[0]);
    covered.delete(at);
    anchors.set(at, {
      anchorRow: m.row,
      anchorCol: m.col,
      endRow: m.row + m.rowSpan - 1,
      endCol: m.col + m.colSpan - 1,
      rowSpan: rows.length,
      colSpan: cols.length,
      width: cols.reduce((sum, c) => sum + colWidth(c), 0),
    });
  }
  return { anchors, covered };
}
