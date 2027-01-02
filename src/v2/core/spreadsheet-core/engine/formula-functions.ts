import { FormulaErrorCode } from "../domain/enums/spreadsheet.enum";
import type { CellScalarValue } from "../domain/types/spreadsheet.types";
import {
  FormulaEvalError,
  collectNumbers,
  flattenValues,
  matchesCriteria,
  requireScalar,
  toBoolean,
  toNumber,
  toText,
  toValues,
  type FormulaFn,
} from "./formula-values.helper";
import { matchingPositions } from "./formula-index.helper";
import { DATE_FUNCTIONS } from "./formula-functions-date";
import { LOOKUP_FUNCTIONS } from "./formula-functions-lookup";
import { TEXT_FUNCTIONS } from "./formula-functions-text";

export * from "./formula-values.helper";

const BASE_FUNCTIONS: Record<string, FormulaFn> = {
  SUM: (args) => collectNumbers(args).reduce((a, b) => a + b, 0),

  AVERAGE: (args) => {
    const nums = collectNumbers(args);
    if (nums.length === 0) throw new FormulaEvalError(FormulaErrorCode.DIV0);
    return nums.reduce((a, b) => a + b, 0) / nums.length;
  },

  COUNT: (args) =>
    flattenValues(args).filter((v) => typeof v === "number").length,

  COUNTA: (args) =>
    flattenValues(args).filter((v) => v !== null && v !== "").length,

  MIN: (args) => {
    const nums = collectNumbers(args);
    return nums.length === 0 ? 0 : Math.min(...nums);
  },

  MAX: (args) => {
    const nums = collectNumbers(args);
    return nums.length === 0 ? 0 : Math.max(...nums);
  },

  SUMIF: (args) => {
    const range =
      args[0]?.kind === "range" ? args[0].values : [requireScalar(args[0])];
    const crit = requireScalar(args[1]);
    const sumRange =
      args[2]?.kind === "range"
        ? args[2].values
        : args[2]
          ? [requireScalar(args[2])]
          : range;
    let total = 0;
    for (let i = 0; i < range.length; i += 1) {
      if (matchesCriteria(range[i], crit)) {
        const v = sumRange[i];
        if (typeof v === "number") total += v;
      }
    }
    return total;
  },

  SUMIFS: (args) => {
    if (args.length < 3 || (args.length - 1) % 2 !== 0) {
      throw new FormulaEvalError(FormulaErrorCode.VALUE);
    }
    const sumRange =
      args[0].kind === "range" ? args[0].values : [args[0].value];
    const pairs: [CellScalarValue[], CellScalarValue][] = [];
    for (let p = 1; p < args.length; p += 2)
      pairs.push([toValues(args[p]), requireScalar(args[p + 1])]);
    return matchingPositions(sumRange.length, pairs).reduce((total, i) => {
      const v = sumRange[i];
      return typeof v === "number" ? total + v : total;
    }, 0);
  },

  AVERAGEIF: (args) => {
    const range =
      args[0]?.kind === "range" ? args[0].values : [requireScalar(args[0])];
    const crit = requireScalar(args[1]);
    const avgRange =
      args[2]?.kind === "range"
        ? args[2].values
        : args[2]
          ? [requireScalar(args[2])]
          : range;
    let total = 0;
    let count = 0;
    for (let i = 0; i < range.length; i += 1) {
      if (matchesCriteria(range[i], crit) && typeof avgRange[i] === "number") {
        total += avgRange[i] as number;
        count += 1;
      }
    }
    if (count === 0) throw new FormulaEvalError(FormulaErrorCode.DIV0);
    return total / count;
  },

  COUNTIF: (args) => {
    const range =
      args[0]?.kind === "range" ? args[0].values : [requireScalar(args[0])];
    const crit = requireScalar(args[1]);
    return range.filter((v) => matchesCriteria(v, crit)).length;
  },

  ROUND: (args) => {
    const n = toNumber(requireScalar(args[0]));
    const d = args[1] ? Math.trunc(toNumber(requireScalar(args[1]))) : 0;
    const factor = 10 ** d;
    // Nửa thì làm tròn ra xa số 0 như Excel, kể cả số âm.
    const rounded = Math.round((Math.abs(n) + Number.EPSILON) * factor);
    return n < 0 ? -rounded / factor : rounded / factor;
  },

  ROUNDUP: (args) => {
    const n = toNumber(requireScalar(args[0]));
    const d = args[1] ? Math.trunc(toNumber(requireScalar(args[1]))) : 0;
    const factor = 10 ** d;
    return (n >= 0 ? Math.ceil(n * factor) : Math.floor(n * factor)) / factor;
  },

  ROUNDDOWN: (args) => {
    const n = toNumber(requireScalar(args[0]));
    const d = args[1] ? Math.trunc(toNumber(requireScalar(args[1]))) : 0;
    const factor = 10 ** d;
    return Math.trunc(n * factor) / factor;
  },

  ABS: (args) => Math.abs(toNumber(requireScalar(args[0]))),
  INT: (args) => Math.floor(toNumber(requireScalar(args[0]))),
  SQRT: (args) => {
    const n = toNumber(requireScalar(args[0]));
    if (n < 0) throw new FormulaEvalError(FormulaErrorCode.VALUE);
    return Math.sqrt(n);
  },
  POWER: (args) =>
    Math.pow(
      toNumber(requireScalar(args[0])),
      toNumber(requireScalar(args[1])),
    ),
  MOD: (args) => {
    const a = toNumber(requireScalar(args[0]));
    const b = toNumber(requireScalar(args[1]));
    if (b === 0) throw new FormulaEvalError(FormulaErrorCode.DIV0);
    return ((a % b) + b) % b;
  },

  IF: (args) => {
    const cond = toBoolean(requireScalar(args[0]));
    if (cond) return args[1] ? requireScalar(args[1]) : true;
    return args[2] ? requireScalar(args[2]) : false;
  },

  IFS: (args) => {
    for (let i = 0; i < args.length - 1; i += 2) {
      if (toBoolean(requireScalar(args[i]))) {
        return requireScalar(args[i + 1]);
      }
    }
    throw new FormulaEvalError(FormulaErrorCode.NA);
  },

  AND: (args) => flattenValues(args).every((v) => toBoolean(v)),
  OR: (args) => flattenValues(args).some((v) => toBoolean(v)),
  NOT: (args) => !toBoolean(requireScalar(args[0])),
  ISBLANK: (args) => {
    const v = requireScalar(args[0]);
    return v === null || v === "";
  },
  ISNUMBER: (args) => typeof requireScalar(args[0]) === "number",

  CONCAT: (args) => flattenValues(args).map(toText).join(""),
  CONCATENATE: (args) => flattenValues(args).map(toText).join(""),
  LEN: (args) => toText(requireScalar(args[0])).length,
  LEFT: (args) => {
    const s = toText(requireScalar(args[0]));
    const n = args[1]
      ? Math.max(0, Math.trunc(toNumber(requireScalar(args[1]))))
      : 1;
    return s.slice(0, n);
  },
  RIGHT: (args) => {
    const s = toText(requireScalar(args[0]));
    const n = args[1]
      ? Math.max(0, Math.trunc(toNumber(requireScalar(args[1]))))
      : 1;
    return n === 0 ? "" : s.slice(-n);
  },
  MID: (args) => {
    const s = toText(requireScalar(args[0]));
    const start = Math.max(1, Math.trunc(toNumber(requireScalar(args[1]))));
    const len = Math.max(0, Math.trunc(toNumber(requireScalar(args[2]))));
    return s.slice(start - 1, start - 1 + len);
  },
  TRIM: (args) => toText(requireScalar(args[0])).trim().replace(/\s+/g, " "),
  UPPER: (args) => toText(requireScalar(args[0])).toUpperCase(),
  LOWER: (args) => toText(requireScalar(args[0])).toLowerCase(),

  PMT: (args) => {
    const rate = toNumber(requireScalar(args[0]));
    const nper = toNumber(requireScalar(args[1]));
    const pv = toNumber(requireScalar(args[2]));
    const fv = args[3] ? toNumber(requireScalar(args[3])) : 0;
    if (nper <= 0) throw new FormulaEvalError(FormulaErrorCode.VALUE);
    if (rate === 0) return -(pv + fv) / nper;
    const pvif = Math.pow(1 + rate, nper);
    return (-rate * (pv * pvif + fv)) / (pvif - 1);
  },

  FV: (args) => {
    const rate = toNumber(requireScalar(args[0]));
    const nper = toNumber(requireScalar(args[1]));
    const pmt = toNumber(requireScalar(args[2]));
    const pv = args[3] ? toNumber(requireScalar(args[3])) : 0;
    if (rate === 0) return -(pv + pmt * nper);
    const pvif = Math.pow(1 + rate, nper);
    return -(pv * pvif + pmt * ((pvif - 1) / rate));
  },

  PV: (args) => {
    const rate = toNumber(requireScalar(args[0]));
    const nper = toNumber(requireScalar(args[1]));
    const pmt = toNumber(requireScalar(args[2]));
    const fv = args[3] ? toNumber(requireScalar(args[3])) : 0;
    if (rate === 0) return -(fv + pmt * nper);
    const pvif = Math.pow(1 + rate, nper);
    return -(fv + pmt * ((pvif - 1) / rate)) / pvif;
  },
};

export const FORMULA_FUNCTIONS: Record<string, FormulaFn> = {
  ...BASE_FUNCTIONS,
  ...LOOKUP_FUNCTIONS,
  ...TEXT_FUNCTIONS,
  ...DATE_FUNCTIONS,
};

/** Hàm evaluator xử lý riêng (cần AST hoặc tọa độ ô), không nằm trong FORMULA_FUNCTIONS. */
export const EVALUATOR_FUNCTION_NAMES = ["IFERROR", "SUBTOTAL"];

export const FORMULA_FUNCTION_NAMES = [
  ...Object.keys(FORMULA_FUNCTIONS),
  ...EVALUATOR_FUNCTION_NAMES,
].sort();
