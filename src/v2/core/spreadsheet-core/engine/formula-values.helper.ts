import { FormulaErrorCode } from "../domain/enums/spreadsheet.enum";
import type { CellScalarValue } from "../domain/types/spreadsheet.types";

export class FormulaEvalError extends Error {
  constructor(public readonly code: FormulaErrorCode) {
    super(code);
  }
}

/**
 * Đối số đã tính của một hàm. Range giữ giá trị theo thứ tự dòng trước (row-major);
 * `rows`/`cols` là kích thước vùng (thiếu thì coi là một cột).
 */
export type EvalArg =
  | { kind: "scalar"; value: CellScalarValue }
  | { kind: "range"; values: CellScalarValue[]; rows?: number; cols?: number };

export type FormulaFn = (args: EvalArg[]) => CellScalarValue;

export function toNumber(val: CellScalarValue): number {
  if (typeof val === "number") return val;
  if (typeof val === "boolean") return val ? 1 : 0;
  if (val === null || val === "") return 0;
  const n = Number(val);
  if (Number.isFinite(n)) return n;
  throw new FormulaEvalError(FormulaErrorCode.VALUE);
}

export function toText(val: CellScalarValue): string {
  if (val === null) return "";
  if (typeof val === "boolean") return val ? "TRUE" : "FALSE";
  return String(val);
}

export function toBoolean(val: CellScalarValue): boolean {
  if (typeof val === "boolean") return val;
  if (typeof val === "number") return val !== 0;
  if (val === null || val === "") return false;
  const upper = val.trim().toUpperCase();
  if (upper === "TRUE") return true;
  if (upper === "FALSE") return false;
  throw new FormulaEvalError(FormulaErrorCode.VALUE);
}

export function collectNumbers(args: EvalArg[]): number[] {
  const nums: number[] = [];
  for (const arg of args) {
    if (arg.kind === "range") {
      for (const v of arg.values) {
        if (typeof v === "number" && Number.isFinite(v)) nums.push(v);
      }
    } else if (typeof arg.value === "number") {
      nums.push(arg.value);
    } else if (typeof arg.value === "boolean") {
      nums.push(arg.value ? 1 : 0);
    } else if (typeof arg.value === "string" && arg.value.trim() !== "") {
      nums.push(toNumber(arg.value));
    }
  }
  return nums;
}

export function flattenValues(args: EvalArg[]): CellScalarValue[] {
  const out: CellScalarValue[] = [];
  for (const arg of args) {
    if (arg.kind === "range") out.push(...arg.values);
    else out.push(arg.value);
  }
  return out;
}

export function matchesCriteria(
  val: CellScalarValue,
  criteria: CellScalarValue,
): boolean {
  if (typeof criteria === "number") {
    return typeof val === "number"
      ? val === criteria
      : Number(val) === criteria;
  }
  if (typeof criteria === "boolean") return val === criteria;
  const critStr = toText(criteria).trim();
  const opMatch = /^(<=|>=|<>|<|>|=)(.*)$/.exec(critStr);
  if (opMatch) {
    const op = opMatch[1];
    const rhsRaw = opMatch[2].trim();
    const rhsNum = Number(rhsRaw);
    const lhsNum = typeof val === "number" ? val : Number(val);
    if (
      rhsRaw !== "" &&
      Number.isFinite(rhsNum) &&
      val !== null &&
      val !== "" &&
      Number.isFinite(lhsNum)
    ) {
      if (op === ">") return lhsNum > rhsNum;
      if (op === ">=") return lhsNum >= rhsNum;
      if (op === "<") return lhsNum < rhsNum;
      if (op === "<=") return lhsNum <= rhsNum;
      if (op === "<>") return lhsNum !== rhsNum;
      return lhsNum === rhsNum;
    }
    const lhsStr = toText(val).toLowerCase();
    const rhsStr = rhsRaw.toLowerCase();
    if (op === "<>") return lhsStr !== rhsStr;
    if (op === "=") return lhsStr === rhsStr;
    return false;
  }
  return toText(val).toLowerCase() === critStr.toLowerCase();
}

export function requireScalar(arg: EvalArg | undefined): CellScalarValue {
  if (!arg) throw new FormulaEvalError(FormulaErrorCode.VALUE);
  if (arg.kind === "range") return arg.values[0] ?? null;
  return arg.value;
}

/** Vùng 2 chiều của một đối số (scalar là vùng 1×1). */
export interface EvalGrid {
  values: CellScalarValue[];
  rows: number;
  cols: number;
}

export function toGrid(arg: EvalArg | undefined): EvalGrid {
  if (!arg) throw new FormulaEvalError(FormulaErrorCode.VALUE);
  if (arg.kind === "scalar") return { values: [arg.value], rows: 1, cols: 1 };
  const cols = arg.cols ?? 1;
  return {
    values: arg.values,
    rows: arg.rows ?? Math.ceil(arg.values.length / cols),
    cols,
  };
}

/** Giá trị phẳng của đối số (scalar thành mảng 1 phần tử). */
export function toValues(arg: EvalArg | undefined): CellScalarValue[] {
  return toGrid(arg).values;
}

/** So bằng như Excel: ô trống bằng "" và bằng 0, chữ không phân biệt hoa thường, khác kiểu thì khác. */
export function looseEqual(a: CellScalarValue, b: CellScalarValue): boolean {
  if (a === null || b === null) {
    const other = a ?? b;
    return other === null || other === "" || other === 0 || other === false;
  }
  return typeof a === "string" && typeof b === "string"
    ? a.toLowerCase() === b.toLowerCase()
    : a === b;
}
