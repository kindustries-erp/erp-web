import { colIndexToLetters } from "@/v2/core/spreadsheet-core";
import type {
  ReconciliationFormulaRefs,
  ReconciliationSheetSpec,
} from "../types/reconciliationFormula.types";
import type {
  SheetGridColumn,
  SheetGridFlow,
  SheetGridRow,
} from "../types/sheetGrid.types";
import { MissingFormulaRef } from "./reconciliationFormulaLayout.rule";

/** Một sheet như đang thấy trên trang. */
export interface SheetFormulaView {
  label: string;
  /** Đủ cột theo thứ tự đang xếp, kể cả cột ẩn (chữ cột vẫn tính). */
  columns: SheetGridColumn[];
  spec?: ReconciliationSheetSpec;
}

export interface SheetFormulaContext extends SheetFormulaView {
  /** Hàng đang hiện; số hàng là thứ tự ở đây, bắt đầu từ 1. */
  rows: SheetGridRow[];
  rowAt: ReadonlyMap<string, number>;
  sheetOf: (key: string) => SheetFormulaView | undefined;
  /** Tên cột và chữ của thu, chi để viết công thức hàng tổng. */
  flow: { header: string; text: Record<SheetGridFlow, string> };
}

/** Công thức cần một hàng đang bị bộ lọc giấu. */
class FilteredRow extends Error {}

const quoteSheet = (label: string) => `'${label.replace(/'/g, "''")}'!`;

/** Chữ cột trên trang; cột phụ trang không hiện thì là `[Tên cột]`. */
function lettersOf(view: SheetFormulaView, key: string) {
  const index = view.columns.findIndex((c) => c.key === key);
  if (index >= 0)
    return colIndexToLetters(view.columns[index].position ?? index);
  const helper = view.spec?.helpers?.find((c) => c.key === key);
  if (!helper) throw new MissingFormulaRef();
  return { helper: `[${helper.header}]` };
}

/** Địa chỉ theo chữ cột và số hàng đang thấy trên trang (khác bảng tính, vì ở đó có thêm hàng tổng, tên cột). */
function pageRefs(
  context: SheetFormulaContext,
  row: number,
): ReconciliationFormulaRefs {
  const at = (key: string, rowNumber: number) => {
    const col = lettersOf(context, key);
    return typeof col === "string" ? `${col}${rowNumber}` : col.helper;
  };
  return {
    cell: (key) => at(key, row),
    sum: (key, rowIds) => {
      const rows = rowIds
        .map((id) => {
          const found = context.rowAt.get(id);
          if (found === undefined) throw new FilteredRow();
          return found;
        })
        .sort((a, b) => a - b);
      if (!rows.length) return "0";
      const [first, last] = [rows[0], rows[rows.length - 1]];
      const start = at(key, first);
      if (rows.length === 1) return start;
      if (start.startsWith("[")) return `SUM(${start})`;
      return last - first === rows.length - 1
        ? `SUM(${start}:${at(key, last)})`
        : `SUM(${rows.map((r) => at(key, r)).join(",")})`;
    },
    range: (key, sheet) => {
      const target = sheet ? context.sheetOf(sheet) : context;
      if (!target) throw new MissingFormulaRef();
      const col = lettersOf(target, key);
      const address = typeof col === "string" ? `${col}:${col}` : col.helper;
      return sheet ? `${quoteSheet(target.label)}${address}` : address;
    },
  };
}

/**
 * Công thức của một ô tự tính, viết như Excel để người dùng đọc. `filtered`: có hàng liên quan đang bị lọc nên không có
 * địa chỉ. `null`: ô không tính bằng công thức.
 */
export function sheetCellFormula(
  context: SheetFormulaContext,
  rowId: string,
  key: string,
): { formula: string } | { filtered: true } | null {
  const build = context.spec?.formulas[key];
  const row = context.rowAt.get(rowId);
  if (!build || row === undefined) return null;
  const record = context.rows[row - 1];
  const value = record.cells[key];
  if (value === null || value === undefined || value === "") return null;
  try {
    const formula = build(pageRefs(context, row), record);
    return formula === null ? null : { formula: `=${formula}` };
  } catch (error) {
    if (error instanceof FilteredRow) return { filtered: true };
    if (error instanceof MissingFormulaRef) return null;
    throw error;
  }
}

/** Công thức hàng tổng của một cột; cột có cả thu lẫn chi thì hai dòng. */
export function sheetTotalFormula(
  context: SheetFormulaContext,
  key: string,
  split: boolean,
): string | null {
  const index = context.columns.findIndex((c) => c.key === key);
  const { rows, spec, flow } = context;
  if (index < 0 || !rows.length) return null;
  const range = (target: string) => {
    const col = lettersOf(context, target);
    return typeof col === "string"
      ? `${col}1:${col}${rows.length}`
      : col.helper;
  };
  const own = range(key);
  if (split) {
    return (["in", "out"] as const)
      .map((side) => `=SUMIFS(${own},[${flow.header}],"${flow.text[side]}")`)
      .join("\n");
  }
  const { countWhen } = spec ?? {};
  return countWhen
    ? `=SUMIFS(${own},${range(countWhen.key)},"${countWhen.criteria}")`
    : `=SUM(${own})`;
}
