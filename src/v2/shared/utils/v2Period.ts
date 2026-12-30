import {
  generateMonthOptions,
  generateQuarterOptions,
  generateYearOptions,
  initMonth,
  initQuarter,
  initYear,
  monthFirstDay,
  monthLastDay,
  quarterFirstDay,
  quarterLastDay,
  yearFirstDay,
  yearLastDay,
} from "./exportPeriod";

export type V2OverviewPeriodUnit = "month" | "quarter" | "year";

/** Khoảng ngày của kỳ và khoảng so sánh, dạng `yyyy-MM-dd`, gồm cả hai đầu. */
export interface V2PeriodRange {
  from: string;
  to: string;
  compareFrom: string;
  compareTo: string;
}

const PATTERNS: Record<V2OverviewPeriodUnit, RegExp> = {
  month: /^\d{4}-(0[1-9]|1[0-2])$/,
  quarter: /^\d{4}-Q[1-4]$/,
  year: /^\d{4}$/,
};

const DAY_MS = 86_400_000;

/** `yyyy-MM`, `yyyy-Qn` hoặc `yyyy`; giá trị lạ trả `null`. */
export const v2PeriodUnit = (
  value: string | null | undefined,
): V2OverviewPeriodUnit | null =>
  (Object.keys(PATTERNS) as V2OverviewPeriodUnit[]).find((unit) =>
    PATTERNS[unit].test(value ?? ""),
  ) ?? null;

export const currentV2Period = (
  unit: V2OverviewPeriodUnit,
  now: Date = new Date(),
): string =>
  ({ month: initMonth, quarter: initQuarter, year: initYear })[unit](now);

const bounds = (value: string): [string, string] => {
  switch (v2PeriodUnit(value)) {
    case "quarter":
      return [quarterFirstDay(value), quarterLastDay(value)];
    case "year":
      return [yearFirstDay(value), yearLastDay(value)];
    default:
      return [monthFirstDay(value), monthLastDay(value)];
  }
};

const previousPeriod = (value: string): string => {
  const year = Number(value.slice(0, 4));
  switch (v2PeriodUnit(value)) {
    case "quarter": {
      const quarter = Number(value.slice(-1));
      return quarter === 1 ? `${year - 1}-Q4` : `${year}-Q${quarter - 1}`;
    }
    case "year":
      return String(year - 1);
    default:
      return initMonth(new Date(year, Number(value.slice(5, 7)) - 2, 1));
  }
};

const toUtc = (date: string) => Date.parse(`${date}T00:00:00Z`);
/** Cộng số ngày vào `yyyy-MM-dd`, không phụ thuộc múi giờ máy. */
export const addV2Days = (date: string, days: number) =>
  new Date(toUtc(date) + days * DAY_MS).toISOString().slice(0, 10);
/** Số ngày từ `from` đến `to` (cùng ngày là 0). */
export const v2DaysBetween = (from: string, to: string) =>
  Math.round((toUtc(to) - toUtc(from)) / DAY_MS);
const earlier = (a: string, b: string) => (a < b ? a : b);

/**
 * Kỳ đang chạy tính tới hôm nay và so với cùng số ngày đầu của kỳ trước;
 * kỳ đã qua thì so trọn kỳ trước.
 */
export const resolveV2Period = (
  value: string,
  now: Date = new Date(),
): V2PeriodRange => {
  const today = `${initMonth(now)}-${String(now.getDate()).padStart(2, "0")}`;
  const [from, end] = bounds(value);
  const [compareFrom, compareEnd] = bounds(previousPeriod(value));
  if (today < from || today >= end) {
    return { from, to: end, compareFrom, compareTo: compareEnd };
  }
  const elapsed = v2DaysBetween(from, today);
  return {
    from,
    to: today,
    compareFrom,
    compareTo: earlier(addV2Days(compareFrom, elapsed), compareEnd),
  };
};

export const v2PeriodOptions = (
  unit: V2OverviewPeriodUnit,
  label: (value: string) => string,
  now: Date = new Date(),
) => {
  const options = {
    month: () => generateMonthOptions(24, now),
    quarter: () => generateQuarterOptions(2, now),
    year: () => generateYearOptions(4, now),
  }[unit]();
  return options.map(({ value }) => ({ value, label: label(value) }));
};

/** Trọn tháng `yyyy-MM`, dùng khi bấm một tháng trên biểu đồ. */
export const v2MonthRange = (month: string) => ({
  from: monthFirstDay(month),
  to: monthLastDay(month),
});

/** Nhãn trục tháng: `2026-12` → `12/26`. */
export const shortV2Month = (month: string) =>
  `${month.slice(5, 7)}/${month.slice(2, 4)}`;

/** Tham số kỳ của các API tổng quan. */
export const toV2PeriodParams = (range: V2PeriodRange) => ({
  date_from: range.from,
  date_to: range.to,
  compare_from: range.compareFrom,
  compare_to: range.compareTo,
});
