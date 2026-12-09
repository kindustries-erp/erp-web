import type { SelectionRange, SpreadsheetSheet } from "../../../model";
import { SPREADSHEET_RANGE_EDGE_COLOR } from "../../../utils/spreadsheetTone";

export interface FormulaHighlight {
  range: SelectionRange;
  color: string;
}

/** Vùng tham chiếu công thức (nếu có) phủ lên ô (row, col). */
export function findHighlight<T extends FormulaHighlight>(
  highlights: T[],
  row: number,
  col: number,
): T | undefined {
  return highlights.find(({ range: { start, end } }) => {
    const inRows =
      row >= Math.min(start.row, end.row) &&
      row <= Math.max(start.row, end.row);
    const inCols =
      col >= Math.min(start.col, end.col) &&
      col <= Math.max(start.col, end.col);
    return inRows && inCols;
  });
}

/** Giữ tọa độ ô trong giới hạn của sheet. */
export function clampCell(sheet: SpreadsheetSheet, row: number, col: number) {
  return {
    row: Math.max(0, Math.min(sheet.rowCount - 1, row)),
    col: Math.max(0, Math.min(sheet.colCount - 1, col)),
  };
}

export interface NormalizedRange {
  minRow: number;
  maxRow: number;
  minCol: number;
  maxCol: number;
}

export interface RangeCellDecor {
  /** Ô nằm trong vùng quét nhiều ô (một ô đơn lẻ không tô nền, như Excel). */
  inRange: boolean;
  /** `box-shadow` inset vẽ viền ở các cạnh mép ngoài của vùng. */
  shadow?: string;
}

/** Nền và viền vùng quét cho ô (row, col). */
export function rangeCellDecor(
  row: number,
  col: number,
  range: NormalizedRange,
  edgeColor: string = SPREADSHEET_RANGE_EDGE_COLOR,
  /** Ô gộp: ô cuối (dưới-phải) của khối, để tính mép phải/dưới. */
  end: { row: number; col: number } = { row, col },
): RangeCellDecor {
  const { minRow, maxRow, minCol, maxCol } = range;
  const coversRange =
    row === minRow &&
    col === minCol &&
    end.row === maxRow &&
    end.col === maxCol;
  const inside =
    row >= minRow && row <= maxRow && col >= minCol && col <= maxCol;
  if (coversRange || !inside) return { inRange: false };
  const edges = [
    row === minRow && `inset 0 1px 0 0 ${edgeColor}`,
    end.col === maxCol && `inset -1px 0 0 0 ${edgeColor}`,
    end.row === maxRow && `inset 0 -1px 0 0 ${edgeColor}`,
    col === minCol && `inset 1px 0 0 0 ${edgeColor}`,
  ].filter(Boolean);
  return { inRange: true, shadow: edges.length ? edges.join(", ") : undefined };
}
