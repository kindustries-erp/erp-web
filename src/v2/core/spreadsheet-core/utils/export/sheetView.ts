import { SPREADSHEET_DEFAULT_COL_WIDTH } from "../../domain/spreadsheet.constants";
import type {
  CellStyle,
  EvaluatedCell,
  SpreadsheetSheet,
} from "../../domain/types/spreadsheet.types";
import { formatCellAddress, parseCellAddress } from "../../engine/cell-address";
import { hiddenSet } from "../../engine/spreadsheet-hidden.helper";
import { computeVisibleRowSet } from "../../hooks/spreadsheetState.helper";

export interface SheetViewCell {
  text: string;
  /** Giá trị số gốc; null khi ô là chữ hoặc trống. */
  number: number | null;
  style?: CellStyle;
  /** Ô gộp: số dòng, cột đang hiện mà ô phủ. */
  rowSpan: number;
  colSpan: number;
}

/** Phần đang hiện của một sheet, đánh số lại từ 0: nguồn chung cho file CSV và PDF. */
export interface SheetView {
  name: string;
  rowCount: number;
  /** Độ rộng (px) từng cột đang hiện. */
  widths: number[];
  /** Các dòng tên cột lặp lại ở đầu mỗi trang. */
  headerRows: number[];
  /** Số cột đầu lặp lại khi bảng phải tách theo chiều ngang. */
  frozenCols: number;
  /** null: ô nằm dưới một ô gộp. */
  cellAt: (row: number, col: number) => SheetViewCell | null;
}

const EMPTY: SheetViewCell = { text: "", number: null, rowSpan: 1, colSpan: 1 };

/** Bỏ dòng cột ẩn, dòng bị lọc và phần trống phía sau ô cuối cùng có dữ liệu. */
export function buildSheetView(
  sheet: SpreadsheetSheet,
  evalMap: Record<string, EvaluatedCell>,
): SheetView {
  let lastRow = -1;
  let lastCol = -1;
  for (const addr in evalMap) {
    if (!evalMap[addr].display) continue;
    const at = parseCellAddress(addr);
    if (!at) continue;
    lastRow = Math.max(lastRow, at.row);
    lastCol = Math.max(lastCol, at.col);
  }
  const visible = computeVisibleRowSet(sheet, evalMap);
  const hiddenCols = hiddenSet(sheet, "col");
  const rows: number[] = [];
  for (let r = 0; r <= lastRow; r += 1)
    if (!visible || visible.has(r)) rows.push(r);
  const cols: number[] = [];
  for (let c = 0; c <= lastCol; c += 1) if (!hiddenCols.has(c)) cols.push(c);

  const spans = new Map<string, SheetViewCell | null>();
  const toCell = (row: number, col: number): SheetViewCell => {
    const cell = evalMap[formatCellAddress(row, col)];
    if (!cell) return EMPTY;
    return {
      text: cell.display,
      number: typeof cell.value === "number" && !cell.error ? cell.value : null,
      style: cell.style,
      rowSpan: 1,
      colSpan: 1,
    };
  };
  for (const m of sheet.merges ?? []) {
    const spanRows = rows.flatMap((r, i) =>
      r >= m.row && r < m.row + m.rowSpan ? [i] : [],
    );
    const spanCols = cols.flatMap((c, i) =>
      c >= m.col && c < m.col + m.colSpan ? [i] : [],
    );
    spanRows.forEach((r, i) =>
      spanCols.forEach((c, j) =>
        spans.set(
          `${r}:${c}`,
          i || j
            ? null
            : {
                ...toCell(m.row, m.col),
                rowSpan: spanRows.length,
                colSpan: spanCols.length,
              },
        ),
      ),
    );
  }

  const isHeader = (row: number) => {
    if (sheet.freezeRow) return row < sheet.freezeRow;
    if (typeof sheet.filterRow === "number") return row === sheet.filterRow;
    return row === rows[0];
  };
  return {
    name: sheet.name,
    rowCount: rows.length,
    widths: cols.map(
      (c) => sheet.colWidths?.[String(c)] ?? SPREADSHEET_DEFAULT_COL_WIDTH,
    ),
    headerRows: rows.flatMap((r, i) => (isHeader(r) ? [i] : [])),
    frozenCols: cols.filter((c) => c < (sheet.freezeCol ?? 0)).length,
    cellAt: (row, col) => {
      const merged = spans.get(`${row}:${col}`);
      return merged === undefined ? toCell(rows[row], cols[col]) : merged;
    },
  };
}
