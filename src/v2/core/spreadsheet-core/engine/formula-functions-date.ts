import { FormulaErrorCode } from "../domain/enums/spreadsheet.enum";
import type { CellScalarValue } from "../domain/types/spreadsheet.types";
import { formatFormulaDate, toFormulaDate } from "./formula-date.helper";
import {
  FormulaEvalError,
  requireScalar,
  toNumber,
  type EvalArg,
  type FormulaFn,
} from "./formula-values.helper";

const pad2 = (n: number) => String(n).padStart(2, "0");

/** Hôm nay theo giờ máy, quy về ngày UTC để cùng hệ với `toFormulaDate`. */
function today(): Date {
  const now = new Date();
  return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
}

/** Ngày từ đối số; không truyền thì là hôm nay (giữ cách dùng cũ `=YEAR()`). */
const dateArg = (arg: EvalArg | undefined): Date =>
  arg ? toFormulaDate(requireScalar(arg)) : today();

const intArg = (arg: EvalArg | undefined): number =>
  Math.trunc(toNumber(requireScalar(arg)));

/** Cộng tháng, kẹp ngày về cuối tháng đích (31/01 + 1 tháng = 28/02). */
function addMonths(d: Date, months: number): Date {
  const y = d.getUTCFullYear();
  const m = d.getUTCMonth() + months;
  const lastDay = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  return new Date(Date.UTC(y, m, Math.min(d.getUTCDate(), lastDay)));
}

const WEEKDAY_BASE: Record<number, (jsDay: number) => number> = {
  1: (d) => d + 1, // CN = 1 … T7 = 7
  2: (d) => ((d + 6) % 7) + 1, // T2 = 1 … CN = 7
  3: (d) => (d + 6) % 7, // T2 = 0 … CN = 6
};

export const DATE_FUNCTIONS: Record<string, FormulaFn> = {
  TODAY: () => formatFormulaDate(today()),
  NOW: () => {
    const d = new Date();
    return `${formatFormulaDate(today())} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
  },
  YEAR: (args) => dateArg(args[0]).getUTCFullYear(),
  MONTH: (args) => dateArg(args[0]).getUTCMonth() + 1,
  DAY: (args) => dateArg(args[0]).getUTCDate(),

  /** DATE(năm, tháng, ngày): tháng/ngày tràn tự chuyển như Excel (tháng 13 = tháng 1 năm sau). */
  DATE: (args) => {
    const year = intArg(args[0]);
    if (year < 0 || year > 9999)
      throw new FormulaEvalError(FormulaErrorCode.VALUE);
    const full = year < 1900 ? year + 1900 : year;
    return formatFormulaDate(
      new Date(Date.UTC(full, intArg(args[1]) - 1, intArg(args[2]))),
    );
  },
  EDATE: (args) =>
    formatFormulaDate(addMonths(dateArg(args[0]), intArg(args[1]))),
  EOMONTH: (args) => {
    const shifted = addMonths(dateArg(args[0]), intArg(args[1]));
    return formatFormulaDate(
      new Date(
        Date.UTC(shifted.getUTCFullYear(), shifted.getUTCMonth() + 1, 0),
      ),
    );
  },
  WEEKDAY: (args): CellScalarValue => {
    const type = args[1] ? intArg(args[1]) : 1;
    const toWeekday = WEEKDAY_BASE[type];
    if (!toWeekday) throw new FormulaEvalError(FormulaErrorCode.VALUE);
    return toWeekday(dateArg(args[0]).getUTCDay());
  },
};
