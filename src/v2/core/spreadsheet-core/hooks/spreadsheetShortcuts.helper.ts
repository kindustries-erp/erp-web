import {
  copyCells,
  formatCellAddress,
  hasActiveColumnFilters,
  normalizeSelectionRange,
  parseCellAddress,
  shiftFormulaReferences,
  type CellCoord,
  type SelectionRange,
  type SpreadsheetSheet,
} from "../model";

/** Phần sheet đủ để dò mép vùng dữ liệu (Ctrl+mũi tên), dùng cả cho point mode công thức. */
export type SpreadsheetJumpGrid = Pick<
  SpreadsheetSheet,
  "rowCount" | "colCount" | "cells"
>;

function hasCellContent(
  sheet: SpreadsheetJumpGrid,
  row: number,
  col: number,
): boolean {
  const cell = sheet.cells[formatCellAddress(row, col)];
  return Boolean(cell && cell.raw !== "");
}

export function fillDownSelection(
  sheet: SpreadsheetSheet,
  selection: SelectionRange,
): SpreadsheetSheet {
  const { minRow, maxRow, minCol, maxCol } = normalizeSelectionRange(selection);
  const nextCells = copyCells(sheet.cells);

  if (minRow === maxRow) {
    if (minRow === 0) return sheet;
    const srcRow = minRow - 1;
    for (let c = minCol; c <= maxCol; c += 1) {
      const src = nextCells[formatCellAddress(srcRow, c)];
      const dstAddr = formatCellAddress(minRow, c);
      if (!src || src.raw === "") {
        delete nextCells[dstAddr];
      } else {
        nextCells[dstAddr] = {
          raw: shiftFormulaReferences(src.raw, 1, 0),
          ...(src.style ? { style: { ...src.style } } : {}),
        };
      }
    }
    return { ...sheet, cells: nextCells };
  }

  for (let r = minRow + 1; r <= maxRow; r += 1) {
    const dRow = r - minRow;
    for (let c = minCol; c <= maxCol; c += 1) {
      const src = nextCells[formatCellAddress(minRow, c)];
      const dstAddr = formatCellAddress(r, c);
      if (!src || src.raw === "") {
        delete nextCells[dstAddr];
      } else {
        nextCells[dstAddr] = {
          raw: shiftFormulaReferences(src.raw, dRow, 0),
          ...(src.style ? { style: { ...src.style } } : {}),
        };
      }
    }
  }
  return { ...sheet, cells: nextCells };
}

export function fillRightSelection(
  sheet: SpreadsheetSheet,
  selection: SelectionRange,
): SpreadsheetSheet {
  const { minRow, maxRow, minCol, maxCol } = normalizeSelectionRange(selection);
  const nextCells = copyCells(sheet.cells);

  if (minCol === maxCol) {
    if (minCol === 0) return sheet;
    const srcCol = minCol - 1;
    for (let r = minRow; r <= maxRow; r += 1) {
      const src = nextCells[formatCellAddress(r, srcCol)];
      const dstAddr = formatCellAddress(r, minCol);
      if (!src || src.raw === "") {
        delete nextCells[dstAddr];
      } else {
        nextCells[dstAddr] = {
          raw: shiftFormulaReferences(src.raw, 0, 1),
          ...(src.style ? { style: { ...src.style } } : {}),
        };
      }
    }
    return { ...sheet, cells: nextCells };
  }

  for (let c = minCol + 1; c <= maxCol; c += 1) {
    const dCol = c - minCol;
    for (let r = minRow; r <= maxRow; r += 1) {
      const src = nextCells[formatCellAddress(r, minCol)];
      const dstAddr = formatCellAddress(r, c);
      if (!src || src.raw === "") {
        delete nextCells[dstAddr];
      } else {
        nextCells[dstAddr] = {
          raw: shiftFormulaReferences(src.raw, 0, dCol),
          ...(src.style ? { style: { ...src.style } } : {}),
        };
      }
    }
  }
  return { ...sheet, cells: nextCells };
}

export function findJumpTarget(
  sheet: SpreadsheetJumpGrid,
  from: CellCoord,
  dRow: number,
  dCol: number,
): CellCoord {
  const clampRow = (r: number) => Math.max(0, Math.min(sheet.rowCount - 1, r));
  const clampCol = (c: number) => Math.max(0, Math.min(sheet.colCount - 1, c));
  const nextRow = clampRow(from.row + dRow);
  const nextCol = clampCol(from.col + dCol);
  if (nextRow === from.row && nextCol === from.col) return from;

  const curFilled = hasCellContent(sheet, from.row, from.col);
  const nextFilled = hasCellContent(sheet, nextRow, nextCol);

  let r = nextRow;
  let c = nextCol;

  if (curFilled && nextFilled) {
    while (true) {
      const nr = r + dRow;
      const nc = c + dCol;
      if (nr < 0 || nr >= sheet.rowCount || nc < 0 || nc >= sheet.colCount) {
        return { row: r, col: c };
      }
      if (!hasCellContent(sheet, nr, nc)) {
        return { row: r, col: c };
      }
      r = nr;
      c = nc;
    }
  }

  while (true) {
    if (hasCellContent(sheet, r, c)) {
      return { row: r, col: c };
    }
    const nr = r + dRow;
    const nc = c + dCol;
    if (nr < 0 || nr >= sheet.rowCount || nc < 0 || nc >= sheet.colCount) {
      return { row: r, col: c };
    }
    r = nr;
    c = nc;
  }
}

export function findLastUsedCoord(sheet: SpreadsheetSheet): CellCoord {
  let maxRow = 0;
  let maxCol = 0;
  for (const [addr, cell] of Object.entries(sheet.cells)) {
    if (!cell || cell.raw === "") continue;
    const parsed = parseCellAddress(addr);
    if (parsed) {
      maxRow = Math.max(maxRow, parsed.row);
      maxCol = Math.max(maxCol, parsed.col);
    }
  }
  return { row: maxRow, col: maxCol };
}

export function findSelectAllRange(
  sheet: SpreadsheetSheet,
  current: SelectionRange,
): SelectionRange {
  const fullSheet: SelectionRange = {
    start: { row: 0, col: 0 },
    end: { row: sheet.rowCount - 1, col: sheet.colCount - 1 },
  };
  const { row, col } = current.start;
  if (!hasCellContent(sheet, row, col)) return fullSheet;

  let minRow = row;
  let maxRow = row;
  let minCol = col;
  let maxCol = col;

  while (minRow > 0 && hasCellContent(sheet, minRow - 1, col)) minRow -= 1;
  while (maxRow < sheet.rowCount - 1 && hasCellContent(sheet, maxRow + 1, col))
    maxRow += 1;
  while (minCol > 0 && hasCellContent(sheet, row, minCol - 1)) minCol -= 1;
  while (maxCol < sheet.colCount - 1 && hasCellContent(sheet, row, maxCol + 1))
    maxCol += 1;

  const norm = normalizeSelectionRange(current);
  if (
    norm.minRow === minRow &&
    norm.maxRow === maxRow &&
    norm.minCol === minCol &&
    norm.maxCol === maxCol
  ) {
    return fullSheet;
  }
  return {
    start: { row: minRow, col: minCol },
    end: { row: maxRow, col: maxCol },
  };
}

/** Alt+=: tổng vùng số liền kề phía trên (ưu tiên) hoặc bên trái. Sheet đang lọc thì dùng `SUBTOTAL(109, …)` để bỏ dòng bị ẩn. */
export function buildAutoSumForCell(
  sheet: SpreadsheetSheet,
  coord: CellCoord,
): string {
  const wrap = (range: string) =>
    hasActiveColumnFilters(sheet)
      ? `=SUBTOTAL(109,${range})`
      : `=SUM(${range})`;
  // Prefer vertical numeric cells directly above
  if (coord.row > 0 && hasCellContent(sheet, coord.row - 1, coord.col)) {
    let top = coord.row - 1;
    while (top > 0 && hasCellContent(sheet, top - 1, coord.col)) top -= 1;
    return wrap(
      `${formatCellAddress(top, coord.col)}:${formatCellAddress(coord.row - 1, coord.col)}`,
    );
  }
  // Fallback to horizontal cells directly to the left
  if (coord.col > 0 && hasCellContent(sheet, coord.row, coord.col - 1)) {
    let left = coord.col - 1;
    while (left > 0 && hasCellContent(sheet, coord.row, left - 1)) left -= 1;
    return wrap(
      `${formatCellAddress(coord.row, left)}:${formatCellAddress(coord.row, coord.col - 1)}`,
    );
  }
  return hasActiveColumnFilters(sheet) ? "=SUBTOTAL(109,)" : "=SUM()";
}
