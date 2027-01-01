import { FormulaErrorCode } from "../domain/enums/spreadsheet.enum";
import type { CellScalarValue } from "../domain/types/spreadsheet.types";
import {
  FormulaEvalError,
  matchesCriteria,
  requireScalar,
  toBoolean,
  toGrid,
  toNumber,
  toText,
  toValues,
  type EvalArg,
  type EvalGrid,
  type FormulaFn,
} from "./formula-values.helper";
import { exactPosition, matchingPositions } from "./formula-index.helper";

const fail = (code: FormulaErrorCode): never => {
  throw new FormulaEvalError(code);
};

const isBlank = (v: CellScalarValue) => v === null || v === "";

/** So sánh để dò gần đúng: số < chữ < logic (như Excel); ô trống trả null (bỏ qua). */
function compareValues(a: CellScalarValue, b: CellScalarValue): number | null {
  if (isBlank(a) || isBlank(b)) return null;
  const rank = (v: CellScalarValue) =>
    typeof v === "number" ? 0 : typeof v === "string" ? 1 : 2;
  if (rank(a) !== rank(b)) return rank(a) - rank(b);
  if (typeof a === "number" && typeof b === "number") return a - b;
  return toText(a).toLowerCase().localeCompare(toText(b).toLowerCase());
}

/**
 * Vị trí (0-based) theo kiểu MATCH: 0 khớp chính xác; 1 khớp hoặc giá trị lớn nhất ≤ đích;
 * -1 khớp hoặc giá trị nhỏ nhất ≥ đích. Không tìm thấy trả -1.
 */
function findPosition(
  values: CellScalarValue[],
  target: CellScalarValue,
  mode: number,
): number {
  if (mode === 0) return exactPosition(values, target);
  const exact = values.findIndex((v) => compareValues(v, target) === 0);
  if (exact >= 0) return exact;
  let best = -1;
  values.forEach((v, i) => {
    const cmp = compareValues(v, target);
    if (cmp === null || (mode > 0 ? cmp > 0 : cmp < 0)) return;
    const vsBest = best < 0 ? null : (compareValues(v, values[best]) ?? 0);
    if (vsBest === null || (mode > 0 ? vsBest > 0 : vsBest < 0)) best = i;
  });
  return best;
}

/** Một dòng hoặc một cột của vùng (dòng nếu vùng nằm ngang). */
function vectorOf(grid: EvalGrid): CellScalarValue[] {
  if (grid.rows > 1 && grid.cols > 1) fail(FormulaErrorCode.NA);
  return grid.values;
}

function cellAt(grid: EvalGrid, row: number, col: number): CellScalarValue {
  if (row < 0 || col < 0 || row >= grid.rows || col >= grid.cols) {
    fail(FormulaErrorCode.REF);
  }
  return grid.values[row * grid.cols + col];
}

/** Lọc chỉ số thỏa mọi cặp (vùng, điều kiện) bắt đầu từ args[from]. */
function ifsMatches(args: EvalArg[], from: number, length: number): boolean[] {
  if (args.length - from < 2 || (args.length - from) % 2 !== 0) {
    fail(FormulaErrorCode.VALUE);
  }
  const mask = Array.from({ length }, () => true);
  for (let p = from; p < args.length; p += 2) {
    const range = toValues(args[p]);
    if (range.length !== length) fail(FormulaErrorCode.VALUE);
    const crit = requireScalar(args[p + 1]);
    range.forEach((v, i) => {
      if (mask[i] && !matchesCriteria(v, crit)) mask[i] = false;
    });
  }
  return mask;
}

function numbersWhere(args: EvalArg[]): number[] {
  const target = toValues(args[0]);
  const mask = ifsMatches(args, 1, target.length);
  return target.filter((v, i): v is number => mask[i] && typeof v === "number");
}

export const LOOKUP_FUNCTIONS: Record<string, FormulaFn> = {
  VLOOKUP: (args) => {
    const target = requireScalar(args[0]);
    const table = toGrid(args[1]);
    const colIndex = Math.trunc(toNumber(requireScalar(args[2])));
    const approximate = args[3] ? toBoolean(requireScalar(args[3])) : true;
    if (colIndex < 1) fail(FormulaErrorCode.VALUE);
    if (colIndex > table.cols) fail(FormulaErrorCode.REF);
    const firstCol = Array.from({ length: table.rows }, (_, r) =>
      cellAt(table, r, 0),
    );
    const row = findPosition(firstCol, target, approximate ? 1 : 0);
    if (row < 0) fail(FormulaErrorCode.NA);
    return cellAt(table, row, colIndex - 1);
  },

  XLOOKUP: (args) => {
    const target = requireScalar(args[0]);
    const lookupGrid = toGrid(args[1]);
    const lookup = vectorOf(lookupGrid);
    const result = toGrid(args[2]);
    const matchMode = args[4] ? toNumber(requireScalar(args[4])) : 0;
    const reverse = args[5] ? toNumber(requireScalar(args[5])) < 0 : false;
    const ordered = reverse ? [...lookup].reverse() : lookup;
    let pos = findPosition(ordered, target, matchMode === 0 ? 0 : -matchMode);
    if (pos >= 0 && reverse) pos = lookup.length - 1 - pos;
    if (pos < 0) {
      return args[3] ? requireScalar(args[3]) : fail(FormulaErrorCode.NA);
    }
    return lookupGrid.cols === 1
      ? cellAt(result, pos, 0)
      : cellAt(result, 0, pos);
  },

  INDEX: (args) => {
    const grid = toGrid(args[0]);
    const first = Math.trunc(toNumber(requireScalar(args[1])));
    const second = args[2] ? Math.trunc(toNumber(requireScalar(args[2]))) : 0;
    if (first < 0 || second < 0) fail(FormulaErrorCode.VALUE);
    // Vùng một dòng với một chỉ số: chỉ số đó là cột.
    if (grid.rows === 1 && !args[2]) return cellAt(grid, 0, first - 1);
    if (first === 0 || (second === 0 && grid.cols > 1)) {
      fail(FormulaErrorCode.VALUE);
    }
    return cellAt(grid, first - 1, Math.max(second, 1) - 1);
  },

  MATCH: (args) => {
    const target = requireScalar(args[0]);
    const values = vectorOf(toGrid(args[1]));
    const mode = args[2] ? Math.sign(toNumber(requireScalar(args[2]))) : 1;
    const pos = findPosition(values, target, mode);
    return pos < 0 ? fail(FormulaErrorCode.NA) : pos + 1;
  },

  COUNTIFS: (args) => {
    const length = toValues(args[0]).length;
    if (args.length % 2) fail(FormulaErrorCode.VALUE);
    const pairs: [CellScalarValue[], CellScalarValue][] = [];
    for (let p = 0; p < args.length; p += 2) {
      const range = toValues(args[p]);
      if (range.length !== length) fail(FormulaErrorCode.VALUE);
      pairs.push([range, requireScalar(args[p + 1])]);
    }
    return matchingPositions(length, pairs).length;
  },

  AVERAGEIFS: (args) => {
    const nums = numbersWhere(args);
    if (nums.length === 0) fail(FormulaErrorCode.DIV0);
    return nums.reduce((a, b) => a + b, 0) / nums.length;
  },

  MAXIFS: (args) => {
    const nums = numbersWhere(args);
    return nums.length ? Math.max(...nums) : 0;
  },

  MINIFS: (args) => {
    const nums = numbersWhere(args);
    return nums.length ? Math.min(...nums) : 0;
  },

  SUMPRODUCT: (args) => {
    if (args.length === 0) fail(FormulaErrorCode.VALUE);
    const arrays = args.map(toValues);
    const length = arrays[0].length;
    if (arrays.some((a) => a.length !== length)) fail(FormulaErrorCode.VALUE);
    let total = 0;
    for (let i = 0; i < length; i += 1) {
      total += arrays.reduce(
        (prod, arr) =>
          prod * (typeof arr[i] === "number" ? (arr[i] as number) : 0),
        1,
      );
    }
    return total;
  },
};
