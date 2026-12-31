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

export interface SheetSelectionStats {
  count: number;
  /** Tổng các ô tiền; `null` khi vùng chọn không có ô tiền. */
  sum: number | null;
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

/** Gom các ô cần ghi từ chữ của từng ô. */
function planner({ rows, columns, describeCell, getEditor }: SheetGridContext) {
  const plan: SheetEditPlan = { edits: [], skipped: 0 };
  return {
    plan,
    put(r: number, c: number, raw: string) {
      const row = rows[r];
      const column = columns[c];
      const editable =
        row && column && describeCell?.(row.id, column.key)?.editable;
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
  const { put, plan } = planner(context);
  const { minRow, maxRow, minCol, maxCol } = normalizeSelectionRange(range);
  const source = parsePastedCells(text);
  const one = source.length === 1 && source[0].length === 1;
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

const rawText = (value: SheetGridValue | undefined) =>
  isBlank(value) ? "" : String(value);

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
      if (describeCell?.(row.id, key)?.editable) {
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
  const { put, plan } = planner(context);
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
  let sum: number | null = null;
  for (const row of rows.slice(minRow, maxRow + 1)) {
    for (const { key, format } of columns.slice(minCol, maxCol + 1)) {
      const value = row.cells[key];
      if (isBlank(value)) continue;
      count += 1;
      if (format === "money" && typeof value === "number") {
        sum = (sum ?? 0) + value;
      }
    }
  }
  return count ? { count, sum } : null;
}
