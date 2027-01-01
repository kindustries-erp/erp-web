import { SpreadsheetStructureOp } from "../domain/enums/spreadsheet.enum";
import {
  SPREADSHEET_MAX_COLS,
  SPREADSHEET_MAX_ROWS,
} from "../domain/spreadsheet.constants";
import type {
  CellRawData,
  SpreadsheetSheet,
} from "../domain/types/spreadsheet.types";
import { formatCellAddress, parseCellAddress } from "./cell-address";
import { remapPivotForStructure } from "./pivot/pivot-sheet-ops";
import { remapSheetExtras } from "./structure-extras.helper";
import {
  isMoveStructureOp,
  isRowStructureOp,
  remapIndex,
  rewriteFormulaForStructure,
  type SpreadsheetStructureChange,
} from "./structure-ref-rewrite";

const isRowChange = (c: SpreadsheetStructureChange) => isRowStructureOp(c.op);

const isInsertChange = (c: SpreadsheetStructureChange) =>
  c.op === SpreadsheetStructureOp.INSERT_ROWS ||
  c.op === SpreadsheetStructureOp.INSERT_COLS;

/** Còn chỗ để chèn không (theo giới hạn chung với API); dời thì `to` phải nằm ngoài khối. */
export function canApplyStructureChange(
  sheet: SpreadsheetSheet,
  change: SpreadsheetStructureChange,
): boolean {
  // Sheet pivot do engine dựng, không chèn xóa trực tiếp.
  if (sheet.pivot) return false;
  if (isMoveStructureOp(change.op)) {
    const total = isRowChange(change) ? sheet.rowCount : sheet.colCount;
    const end = change.index + change.count;
    const to = change.to ?? change.index;
    return (
      change.index >= 0 &&
      end <= total &&
      to >= 0 &&
      to <= total &&
      (to < change.index || to > end)
    );
  }
  if (!isInsertChange(change)) {
    const total = isRowChange(change) ? sheet.rowCount : sheet.colCount;
    return change.count < total;
  }
  return isRowChange(change)
    ? sheet.rowCount + change.count <= SPREADSHEET_MAX_ROWS
    : sheet.colCount + change.count <= SPREADSHEET_MAX_COLS;
}

function remapKeyed<T>(
  map: Record<string, T> | undefined,
  change: SpreadsheetStructureChange,
): Record<string, T> | undefined {
  if (!map) return map;
  const next: Record<string, T> = {};
  for (const [key, value] of Object.entries(map)) {
    const idx = remapIndex(Number(key), change);
    if (idx !== null) next[String(idx)] = value;
  }
  return next;
}

/** Số dòng/cột cố định sau thao tác: chèn trong vùng cố định thì tăng, xóa thì giảm phần giao. */
function remapFreeze(
  freeze: number | undefined,
  change: SpreadsheetStructureChange,
): number | undefined {
  if (!freeze || isMoveStructureOp(change.op)) return freeze;
  if (isInsertChange(change)) {
    return change.index < freeze ? freeze + change.count : freeze;
  }
  const overlap = Math.max(
    0,
    Math.min(freeze, change.index + change.count) - change.index,
  );
  return freeze - overlap;
}

function moveCells(
  sheet: SpreadsheetSheet,
  change: SpreadsheetStructureChange,
): Record<string, CellRawData> {
  const rowChange = isRowChange(change);
  const next: Record<string, CellRawData> = {};
  for (const [addr, cell] of Object.entries(sheet.cells)) {
    const p = parseCellAddress(addr);
    if (!p) continue;
    const idx = remapIndex(rowChange ? p.row : p.col, change);
    if (idx === null) continue;
    const nextAddr = rowChange
      ? formatCellAddress(idx, p.col)
      : formatCellAddress(p.row, idx);
    next[nextAddr] = cell;
  }
  return next;
}

function rewriteSheetFormulas(
  sheet: SpreadsheetSheet,
  change: SpreadsheetStructureChange,
  targetName: string,
): Record<string, CellRawData> {
  let changed = false;
  const next: Record<string, CellRawData> = {};
  for (const [addr, cell] of Object.entries(sheet.cells)) {
    if (!cell.raw.startsWith("=")) {
      next[addr] = cell;
      continue;
    }
    const raw = rewriteFormulaForStructure(
      cell.raw,
      change,
      sheet.name,
      targetName,
    );
    changed ||= raw !== cell.raw;
    next[addr] = raw === cell.raw ? cell : { ...cell, raw };
  }
  return changed ? next : sheet.cells;
}

/**
 * Chèn/xóa/dời dòng, cột ở sheet `sheetId`: dời ô, độ rộng/cao, freeze, filter;
 * viết lại công thức ở mọi sheet có tham chiếu tới sheet đó. Hàm thuần, dùng trong một lần commit (undo 1 bước).
 */
export function applyStructureChange(
  sheets: SpreadsheetSheet[],
  sheetId: string,
  change: SpreadsheetStructureChange,
): SpreadsheetSheet[] {
  const target = sheets.find((s) => s.id === sheetId);
  if (!target || change.count < 1 || !canApplyStructureChange(target, change)) {
    return sheets;
  }
  const rowChange = isRowChange(change);
  const delta = isMoveStructureOp(change.op)
    ? 0
    : isInsertChange(change)
      ? change.count
      : -change.count;
  return sheets.map((sheet) => {
    const rewritten = {
      ...sheet,
      cells: rewriteSheetFormulas(sheet, change, target.name),
    };
    if (sheet.pivot?.sourceSheetId === sheetId)
      return {
        ...rewritten,
        pivot: remapPivotForStructure(sheet.pivot, change),
      };
    if (sheet.id !== sheetId) return rewritten;
    const filterRow =
      rowChange && sheet.filterRow != null
        ? remapIndex(sheet.filterRow, change)
        : sheet.filterRow;
    return {
      ...rewritten,
      cells: moveCells(rewritten, change),
      rowCount: rowChange ? sheet.rowCount + delta : sheet.rowCount,
      colCount: rowChange ? sheet.colCount : sheet.colCount + delta,
      rowHeights: rowChange
        ? remapKeyed(sheet.rowHeights, change)
        : sheet.rowHeights,
      colWidths: rowChange
        ? sheet.colWidths
        : remapKeyed(sheet.colWidths, change),
      columnFilters: rowChange
        ? sheet.columnFilters
        : remapKeyed(sheet.columnFilters, change),
      freezeRow: rowChange
        ? remapFreeze(sheet.freezeRow, change)
        : sheet.freezeRow,
      freezeCol: rowChange
        ? sheet.freezeCol
        : remapFreeze(sheet.freezeCol, change),
      filterRow: filterRow === undefined ? sheet.filterRow : filterRow,
      ...remapSheetExtras(sheet, change),
    };
  });
}
