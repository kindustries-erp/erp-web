import { FormulaErrorCode } from "../domain/enums/spreadsheet.enum";
import type { CellScalarValue } from "../domain/types/spreadsheet.types";
import {
  FormulaEvalError,
  collectNumbers,
  flattenValues,
  type EvalArg,
} from "./formula-values.helper";

const sum = (nums: number[]) => nums.reduce((a, b) => a + b, 0);

function requireNonEmpty(nums: number[], min = 1): number[] {
  if (nums.length < min) throw new FormulaEvalError(FormulaErrorCode.DIV0);
  return nums;
}

function variance(nums: number[], sample: boolean): number {
  const list = requireNonEmpty(nums, sample ? 2 : 1);
  const mean = sum(list) / list.length;
  const sq = sum(list.map((n) => (n - mean) ** 2));
  return sq / (sample ? list.length - 1 : list.length);
}

/** Hàm gộp theo mã SUBTOTAL 1–11 (101–111 dùng cùng hàm, chỉ khác cách xử lý dòng ẩn thủ công). */
const SUBTOTAL_AGGREGATES: Record<number, (args: EvalArg[]) => number> = {
  1: (args) => {
    const nums = requireNonEmpty(collectNumbers(args));
    return sum(nums) / nums.length;
  },
  2: (args) => flattenValues(args).filter((v) => typeof v === "number").length,
  3: (args) => flattenValues(args).filter((v) => v !== null && v !== "").length,
  4: (args) => {
    const nums = collectNumbers(args);
    return nums.length === 0 ? 0 : Math.max(...nums);
  },
  5: (args) => {
    const nums = collectNumbers(args);
    return nums.length === 0 ? 0 : Math.min(...nums);
  },
  6: (args) => {
    const nums = collectNumbers(args);
    return nums.length === 0 ? 0 : nums.reduce((a, b) => a * b, 1);
  },
  7: (args) => Math.sqrt(variance(collectNumbers(args), true)),
  8: (args) => Math.sqrt(variance(collectNumbers(args), false)),
  9: (args) => sum(collectNumbers(args)),
  10: (args) => variance(collectNumbers(args), true),
  11: (args) => variance(collectNumbers(args), false),
};

/**
 * SUBTOTAL(mã, vùng...): `args` đã được evaluator bỏ dòng bị lọc và ô SUBTOTAL lồng.
 * Mã ngoài 1–11 / 101–111 trả `#VALUE!`.
 */
export function evaluateSubtotal(
  code: number,
  args: EvalArg[],
): CellScalarValue {
  const truncated = Math.trunc(code);
  const key = truncated > 100 ? truncated - 100 : truncated;
  const aggregate = SUBTOTAL_AGGREGATES[key];
  if (!aggregate || args.length === 0) {
    throw new FormulaEvalError(FormulaErrorCode.VALUE);
  }
  return aggregate(args);
}

/** Ô có công thức SUBTOTAL thì SUBTOTAL bên ngoài bỏ qua (tránh cộng trùng tổng con). */
export function isSubtotalFormula(raw: string | undefined): boolean {
  return Boolean(raw && raw.startsWith("=") && /SUBTOTAL\s*\(/i.test(raw));
}
