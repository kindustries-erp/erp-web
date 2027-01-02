import { formatDisplayDate } from "@/v2/shared/components";
import { yearFirstDay, yearLastDay } from "@/v2/shared/utils/exportPeriod";
import { v2MonthRange } from "@/v2/shared/utils/v2Period";
import type { ReconciliationTranslate } from "./reconciliationText.rule";

export interface ReconciliationPeriodScope {
  dateFrom: string;
  dateTo: string;
}

export const RECONCILIATION_PERIOD_UNITS = ["month", "year", "custom"] as const;
export type ReconciliationPeriodUnit =
  (typeof RECONCILIATION_PERIOD_UNITS)[number];

export const monthScope = (month: string): ReconciliationPeriodScope => {
  const { from, to } = v2MonthRange(month);
  return { dateFrom: from, dateTo: to };
};
export const yearScope = (year: string): ReconciliationPeriodScope => ({
  dateFrom: yearFirstDay(year),
  dateTo: yearLastDay(year),
});

const previousMonth = (month: string) => {
  const [year, index] = month.split("-").map(Number);
  return index === 1
    ? `${year - 1}-12`
    : `${year}-${String(index - 1).padStart(2, "0")}`;
};
const monthLabel = (month: string) =>
  `${month.slice(5, 7)}/${month.slice(0, 4)}`;

/** Ba kỳ hay dùng: tháng này, tháng trước, cả năm nay. */
export function quickPeriods(currentMonth: string) {
  const last = previousMonth(currentMonth);
  const year = currentMonth.slice(0, 4);
  return [
    {
      key: "thisMonth",
      caption: monthLabel(currentMonth),
      scope: monthScope(currentMonth),
    },
    { key: "lastMonth", caption: monthLabel(last), scope: monthScope(last) },
    { key: "thisYear", caption: year, scope: yearScope(year) },
  ];
}

const same = (a: ReconciliationPeriodScope, from: string, to: string) =>
  a.dateFrom === from && a.dateTo === to;

/** Tên dễ đọc của một khoảng ngày: trọn tháng, trọn năm, còn lại ghi hai đầu. */
export function periodTitle(
  from: string,
  to: string,
  k: ReconciliationTranslate,
) {
  const month = from.slice(0, 7);
  if (same(monthScope(month), from, to)) {
    return k("drawer.monthTitle", { month: monthLabel(month) });
  }
  const year = from.slice(0, 4);
  if (same(yearScope(year), from, to)) return k("drawer.yearTitle", { year });
  return k("drawer.rangeTitle", {
    from: formatDisplayDate(from),
    to: formatDisplayDate(to),
  });
}

const DAY = /^\d{4}-\d{2}-\d{2}$/;

/** Kỳ ghi trên link (`from`, `to`); thiếu hoặc sai thì `null`. */
export function readPeriodScope(
  params: URLSearchParams,
): ReconciliationPeriodScope | null {
  const [from, to] = [params.get("from") ?? "", params.get("to") ?? ""];
  return DAY.test(from) && DAY.test(to) && from <= to
    ? { dateFrom: from, dateTo: to }
    : null;
}
