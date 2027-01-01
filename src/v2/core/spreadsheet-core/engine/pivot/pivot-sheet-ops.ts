import {
  SpreadsheetPivotAggregate,
  SpreadsheetPivotDateGroup,
  SpreadsheetPivotShowAs,
  SpreadsheetPivotSort,
} from "../../domain/enums/pivot.enum";
import type {
  SpreadsheetPivot,
  SpreadsheetPivotField,
  SpreadsheetPivotRange,
} from "../../domain/types/pivot.types";
import type {
  CellRawData,
  CellScalarValue,
  SpreadsheetSheet,
} from "../../domain/types/spreadsheet.types";
import { formatCellAddress } from "../cell-address";
import {
  isMoveStructureOp,
  isRowStructureOp,
  remapIndex,
  remapSpan,
  type SpreadsheetStructureChange,
} from "../structure-ref-rewrite";
import type { PivotResult } from "./pivot-build";
import { pivotDateOf } from "./pivot-key.helper";
import {
  filterPivotRecords,
  readPivotSource,
  recordPath,
  type EvalMap,
  type PivotRecord,
} from "./pivot-source";

/** Trường mới cho một cột: cột ngày thì nhóm theo tháng. */
export function newPivotField(
  col: number,
  title: string,
  records: PivotRecord[],
): SpreadsheetPivotField {
  const first = records.map((r) => r.cell(col)).find((c) => c && c.display);
  return pivotDateOf(first)
    ? { col, title, dateGroup: SpreadsheetPivotDateGroup.MONTH }
    : { col, title };
}

export const isNumericColumn = (col: number, records: PivotRecord[]) => {
  const filled = records
    .map((r) => r.cell(col))
    .filter((c) => c && !c.error && c.display !== "");
  return (
    filled.length > 0 &&
    filled.every((c) => typeof c?.value === "number" && !pivotDateOf(c))
  );
};

/** Cấu hình ban đầu: Hàng là cột chữ đầu tiên, Giá trị là tổng cột số có tổng lớn nhất (thường là cột tiền). */
export function createPivotConfig(
  sheet: SpreadsheetSheet,
  evalMap: EvalMap,
  range: SpreadsheetPivotRange,
  columnWord: string,
): SpreadsheetPivot {
  const { columns, records } = readPivotSource(
    sheet,
    evalMap,
    range,
    columnWord,
  );
  const numeric = columns.filter((c) => isNumericColumn(c.col, records));
  const others = columns.filter((c) => !numeric.includes(c));
  const text = others.find(
    (c) => !newPivotField(c.col, c.title, records).dateGroup,
  );
  const row = text ?? others[0] ?? columns[0];
  const sizeOf = (col: number) =>
    records.reduce((s, r) => s + Math.abs(Number(r.cell(col)?.value ?? 0)), 0);
  const value = numeric.reduce<(typeof numeric)[number] | undefined>(
    (best, c) => (best && sizeOf(best.col) > sizeOf(c.col) ? best : c),
    undefined,
  );
  return {
    sourceSheetId: sheet.id,
    range,
    rows: [newPivotField(row.col, row.title, records)],
    cols: [],
    values: value
      ? [{ ...value, aggregate: SpreadsheetPivotAggregate.SUM }]
      : [{ ...row, aggregate: SpreadsheetPivotAggregate.COUNT }],
    filters: [],
    options: {
      showAs: SpreadsheetPivotShowAs.VALUE,
      sort: SpreadsheetPivotSort.LABEL_ASC,
      grandTotal: true,
      subtotal: true,
    },
  };
}

/** Dòng gốc tạo ra số ở ô (row, col) của pivot; null khi ô đó không phải số liệu. */
export function pivotDrillRecords(
  result: PivotResult,
  row: number,
  col: number,
): PivotRecord[] | null {
  const { layout, source, fields } = result;
  const line = layout?.rows[row];
  const column = layout?.columns[col - layout.labelCols];
  if (!line || line.labelOnly || !column || !source || !fields.values.length)
    return null;
  const matches = (path: string[], own: { key: string }[]) =>
    path.every((key, i) => own[i].key === key);
  return filterPivotRecords(source.records, fields.filters).filter(
    (r) =>
      matches(line.path, recordPath(r, fields.rows)) &&
      matches(column.path ?? [], recordPath(r, fields.cols)),
  );
}

const rawOfValue = (value: CellScalarValue): string => {
  if (value === null) return "";
  if (typeof value === "boolean") return value ? "TRUE" : "FALSE";
  if (typeof value === "number") return String(value);
  return /^[=']/.test(value) ? `'${value}` : value;
};

/** Sheet thường liệt kê các dòng gốc: tiêu đề và giá trị (không mang công thức sang). */
export function pivotDrillCells(
  result: PivotResult,
  records: PivotRecord[],
): Pick<SpreadsheetSheet, "cells" | "rowCount" | "colCount" | "freezeRow"> {
  const columns = result.source?.columns ?? [];
  const cells: Record<string, CellRawData> = {};
  columns.forEach((c, i) => {
    cells[formatCellAddress(0, i)] = {
      raw: rawOfValue(c.title),
      style: { bold: true, bg: "var(--muted)" },
    };
    records.forEach((record, r) => {
      const cell = record.cell(c.col);
      if (!cell || (cell.value === null && !cell.style)) return;
      cells[formatCellAddress(r + 1, i)] = {
        raw: rawOfValue(cell.value),
        ...(cell.style ? { style: cell.style } : {}),
      };
    });
  });
  return {
    cells,
    rowCount: Math.max(30, records.length + 1),
    colCount: Math.max(12, columns.length),
    freezeRow: 1,
  };
}

/** "Chuyển thành bảng thường": giữ ô đang thấy, bỏ cấu hình. */
export function detachPivot(built: SpreadsheetSheet): SpreadsheetSheet {
  const { pivot, ...sheet } = built;
  void pivot;
  return sheet;
}

const remapPivotSpan = (
  a: number,
  b: number,
  change: SpreadsheetStructureChange,
): [number, number] | null => {
  const last = change.index + change.count - 1;
  const to = change.to ?? change.index;
  // Dời trong nội bộ vùng nguồn: vùng không đổi, nếu không dời dòng cuối lên trên sẽ làm hụt dữ liệu.
  if (
    isMoveStructureOp(change.op) &&
    change.index >= a &&
    last <= b &&
    to >= a &&
    to <= b + 1
  )
    return [a, b];
  return remapSpan(a, b, change);
};

/** Chèn, xóa, dời dòng cột ở sheet nguồn: vùng nguồn và vị trí trường dời theo. */
export function remapPivotForStructure(
  pivot: SpreadsheetPivot,
  change: SpreadsheetStructureChange,
): SpreadsheetPivot {
  const { range } = pivot;
  if (isRowStructureOp(change.op)) {
    const span = remapPivotSpan(range.minRow, range.maxRow, change);
    // Cả vùng bị xóa: còn một dòng, pivot báo hết dữ liệu; hoàn tác thì có lại.
    const [minRow, maxRow] = span ?? [change.index, change.index];
    return { ...pivot, range: { ...range, minRow, maxRow } };
  }
  const span = remapPivotSpan(range.minCol, range.maxCol, change);
  const [minCol, maxCol] = span ?? [change.index, change.index];
  const move = <T extends { col: number }>(fields: T[]) =>
    fields.flatMap((f) => {
      const col = remapIndex(f.col, change);
      return col === null ? [] : [{ ...f, col }];
    });
  return {
    ...pivot,
    range: { ...range, minCol, maxCol },
    rows: move(pivot.rows),
    cols: move(pivot.cols),
    values: move(pivot.values),
    filters: move(pivot.filters),
  };
}
