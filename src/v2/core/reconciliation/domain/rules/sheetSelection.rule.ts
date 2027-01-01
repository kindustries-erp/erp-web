import {
  formatCellAddress,
  normalizeSelectionRange,
  type CellCoord,
  type CellRawData,
  type SelectionRange,
  type SpreadsheetSheet,
} from "@/v2/core/spreadsheet-core";
import type {
  SheetGridCellView,
  SheetGridColumn,
  SheetGridEdit,
  SheetGridEditor,
  SheetGridRow,
  SheetGridValue,
} from "../types/sheetGrid.types";
import {
  coerceSheetValue,
  formatSheetCell,
  parsePastedCells,
} from "./sheetGrid.rule";

/** Lưới đang hiện, đủ để tính thao tác trên một vùng chọn. */
export interface SheetGridContext {
  rows: SheetGridRow[];
  columns: SheetGridColumn[];
  describeCell?: (rowId: string, key: string) => SheetGridCellView | undefined;
  getEditor?: (rowId: string, key: string) => SheetGridEditor;
}

/** Các ô sẽ ghi. `skipped`: số ô có nội dung nhưng không nhận được (ô chỉ xem, sai kiểu, ngoài bảng). */
export interface SheetEditPlan {
  edits: SheetGridEdit[];
  skipped: number;
}

/** Cùng dạng với thống kê của `SheetTabsBar`. */
export interface SheetSelectionStats {
  count: number;
  /** Số ô tiền; tổng và trung bình chỉ tính các ô này. */
  numericCount: number;
  sum: number;
  avg: number;
}

const isBlank = (value: unknown) =>
  value === null || value === undefined || value === "";
const clamp = (n: number, max: number) => Math.max(0, Math.min(max, n));

export const singleCell = (cell: CellCoord): SelectionRange => ({
  start: cell,
  end: cell,
});

/** Lọc hoặc bỏ hàng làm bảng ngắn lại thì kéo vùng chọn vào trong bảng. */
export function clampSelection(
  range: SelectionRange,
  rowCount: number,
  colCount: number,
): SelectionRange {
  const fit = (c: CellCoord) => ({
    row: clamp(c.row, rowCount - 1),
    col: clamp(c.col, colCount - 1),
  });
  return { start: fit(range.start), end: fit(range.end) };
}

const textOf = ({ rows, columns }: SheetGridContext, r: number, c: number) =>
  formatSheetCell(rows[r].cells[columns[c].key], columns[c].format);

/**
 * Bảng đối soát dưới dạng sheet của `spreadsheet-core` để dùng chung bộ phím. Ô chỉ dựng khi phím cần dò mép dữ liệu
 * (Ctrl+mũi tên, Ctrl+A, Ctrl+End).
 */
export function toKeyboardSheet(context: SheetGridContext): SpreadsheetSheet {
  let cells: Record<string, CellRawData> | null = null;
  return {
    id: "reconciliation",
    name: "",
    rowCount: context.rows.length,
    colCount: context.columns.length,
    get cells() {
      cells ??= Object.fromEntries(
        context.rows.flatMap((_, r) =>
          context.columns.map((__, c) => [
            formatCellAddress(r, c),
            { raw: textOf(context, r, c) },
          ]),
        ),
      );
      return cells;
    },
  };
}

/** Vùng chọn thành bảng cách bằng tab. Tiền chép dạng số trơn để Excel cài ngôn ngữ nào cũng nhận đúng. */
export function selectionToText(
  context: SheetGridContext,
  range: SelectionRange,
): string {
  const { minRow, maxRow, minCol, maxCol } = normalizeSelectionRange(range);
  return context.rows
    .slice(minRow, maxRow + 1)
    .map((row, dy) =>
      context.columns
        .slice(minCol, maxCol + 1)
        .map((column, dx) => {
          const value = row.cells[column.key];
          return column.format !== "percent" && typeof value === "number"
            ? String(value)
            : textOf(context, minRow + dy, minCol + dx).replace(/\s+/g, " ");
        })
        .join("\t"),
    )
    .join("\n");
}

const rawText = (value: SheetGridValue | undefined) =>
  isBlank(value) ? "" : String(value);

const isSingle = (r: SelectionRange) =>
  r.start.row === r.end.row && r.start.col === r.end.col;

/** Gom các ô cần ghi từ chữ của từng ô. `single`: người dùng nhắm đúng một ô nên được đổi cả ô đang giữ chứng từ. */
function planner(
  { rows, columns, describeCell, getEditor }: SheetGridContext,
  single = false,
) {
  const plan: SheetEditPlan = { edits: [], skipped: 0 };
  return {
    plan,
    put(r: number, c: number, raw: string) {
      const row = rows[r];
      const column = columns[c];
      const cell = row && column && describeCell?.(row.id, column.key);
      if (cell?.guarded && !single) {
        if (raw.trim() && raw.trim() !== rawText(row.cells[column.key])) {
          plan.skipped += 1;
        }
        return;
      }
      const editable = cell?.editable;
      const value =
        editable && getEditor
          ? coerceSheetValue(getEditor(row.id, column.key), raw)
          : undefined;
      if (value !== undefined) {
        plan.edits.push({ rowId: row.id, key: column.key, value });
      } else if (raw.trim()) plan.skipped += 1;
    },
  };
}

/** Dán từ ô trên trái. Clipboard một ô mà đang chọn nhiều ô thì điền cả vùng, như Excel. */
export function planPaste(
  context: SheetGridContext,
  range: SelectionRange,
  text: string,
): SheetEditPlan & { range: SelectionRange } {
  const { minRow, maxRow, minCol, maxCol } = normalizeSelectionRange(range);
  const source = parsePastedCells(text);
  const one = source.length === 1 && source[0].length === 1;
  const { put, plan } = planner(context, one && isSingle(range));
  const height = one ? maxRow - minRow + 1 : source.length;
  const width = one
    ? maxCol - minCol + 1
    : Math.max(...source.map((line) => line.length));
  for (let y = 0; y < height; y += 1) {
    const line = source[one ? 0 : y];
    for (let x = 0; x < (one ? width : line.length); x += 1) {
      put(minRow + y, minCol + x, line[one ? 0 : x]);
    }
  }
  return {
    ...plan,
    range: clampSelection(
      {
        start: { row: minRow, col: minCol },
        end: { row: minRow + height - 1, col: minCol + width - 1 },
      },
      context.rows.length,
      context.columns.length,
    ),
  };
}

/** Ctrl+D, Ctrl+R: chép hàng đầu (cột đầu) của vùng; chỉ chọn một hàng (cột) thì chép từ ô liền trước. */
export function planFill(
  context: SheetGridContext,
  range: SelectionRange,
  direction: "down" | "right",
): SheetEditPlan {
  const { put, plan } = planner(context);
  const { minRow, maxRow, minCol, maxCol } = normalizeSelectionRange(range);
  const down = direction === "down";
  const [min, max] = down ? [minRow, maxRow] : [minCol, maxCol];
  const source = min === max ? min - 1 : min;
  if (source < 0) return plan;
  for (let r = down ? source + 1 : minRow; r <= maxRow; r += 1) {
    for (let c = down ? minCol : source + 1; c <= maxCol; c += 1) {
      const from = context.rows[down ? source : r];
      const { key } = context.columns[down ? c : source];
      put(r, c, rawText(from.cells[key]));
    }
  }
  return plan;
}

/** Kéo nút ở góc vùng chọn: lặp lại nội dung vùng nguồn cho phần mới kéo tới. */
export function planFillTo(
  context: SheetGridContext,
  source: SelectionRange,
  target: SelectionRange,
): SheetEditPlan {
  const { put, plan } = planner(context);
  const from = normalizeSelectionRange(source);
  const to = normalizeSelectionRange(target);
  const wrap = (n: number, min: number, max: number) => {
    const size = max - min + 1;
    return min + ((((n - min) % size) + size) % size);
  };
  for (let r = to.minRow; r <= to.maxRow; r += 1) {
    for (let c = to.minCol; c <= to.maxCol; c += 1) {
      const inSource =
        r >= from.minRow &&
        r <= from.maxRow &&
        c >= from.minCol &&
        c <= from.maxCol;
      if (inSource) continue;
      const row = context.rows[wrap(r, from.minRow, from.maxRow)];
      const { key } = context.columns[wrap(c, from.minCol, from.maxCol)];
      put(r, c, rawText(row.cells[key]));
    }
  }
  return plan;
}

/** Delete: xóa các ô điền được đang có chữ. */
export function planClear(
  { rows, columns, describeCell }: SheetGridContext,
  range: SelectionRange,
): SheetEditPlan {
  const { minRow, maxRow, minCol, maxCol } = normalizeSelectionRange(range);
  const plan: SheetEditPlan = { edits: [], skipped: 0 };
  for (const row of rows.slice(minRow, maxRow + 1)) {
    for (const { key } of columns.slice(minCol, maxCol + 1)) {
      if (isBlank(row.cells[key])) continue;
      const cell = describeCell?.(row.id, key);
      if (cell?.editable && (!cell.guarded || isSingle(range))) {
        plan.edits.push({ rowId: row.id, key, value: null });
      } else plan.skipped += 1;
    }
  }
  return plan;
}

/** Ghi một chuỗi vào ô đang đứng (Ctrl+;). */
export function planInput(
  context: SheetGridContext,
  cell: CellCoord,
  raw: string,
): SheetEditPlan {
  const { put, plan } = planner(context, true);
  put(cell.row, cell.col, raw);
  return plan;
}

/** Số ô có nội dung và tổng tiền; chọn một ô thì không cần. */
export function selectionStats(
  { rows, columns }: SheetGridContext,
  range: SelectionRange,
): SheetSelectionStats | null {
  const { minRow, maxRow, minCol, maxCol } = normalizeSelectionRange(range);
  if (minRow === maxRow && minCol === maxCol) return null;
  let count = 0;
  let numericCount = 0;
  let sum = 0;
  for (const row of rows.slice(minRow, maxRow + 1)) {
    for (const { key, format } of columns.slice(minCol, maxCol + 1)) {
      const value = row.cells[key];
      if (isBlank(value)) continue;
      count += 1;
      if (format === "money" && typeof value === "number") {
        numericCount += 1;
        sum += value;
      }
    }
  }
  return count
    ? { count, numericCount, sum, avg: numericCount ? sum / numericCount : 0 }
    : null;
}

/** Chữ của một ô khi đưa lên thanh nhập: tiền là số trơn, ngày kiểu `dd/mm/yyyy`. */
export function cellInputText(
  { rows, columns }: SheetGridContext,
  { row, col }: CellCoord,
): string {
  const [target, column] = [rows[row], columns[col]];
  if (!target || !column) return "";
  const value = target.cells[column.key];
  return column.format !== "percent" && typeof value === "number"
    ? String(value)
    : formatSheetCell(value, column.format);
}

/** Vùng chọn có ô nào điền được không. */
export function hasEditableCell(
  { rows, columns, describeCell }: SheetGridContext,
  range: SelectionRange,
): boolean {
  const { minRow, maxRow, minCol, maxCol } = normalizeSelectionRange(range);
  const keys = columns.slice(minCol, maxCol + 1);
  return rows
    .slice(minRow, maxRow + 1)
    .some((row) => keys.some((c) => describeCell?.(row.id, c.key)?.editable));
}
