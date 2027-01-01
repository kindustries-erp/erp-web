import { formatDisplayDate } from "@/v2/shared/components";
import { yearFirstDay, yearLastDay } from "@/v2/shared/utils/exportPeriod";
import { v2MonthRange } from "@/v2/shared/utils/v2Period";
import type { GarageReconScope } from "./caseReconciliation.type";
import type { GarageReconWebSession } from "./garageReconWeb.type";

export type GarageReconPeriodScope = Extract<
  GarageReconScope,
  { dateFrom: string }
>;
type Translate = (key: string, vars?: Record<string, unknown>) => string;

export const GARAGE_RECON_PERIOD_UNITS = ["month", "year", "custom"] as const;
export type GarageReconPeriodUnit = (typeof GARAGE_RECON_PERIOD_UNITS)[number];

export const monthScope = (month: string): GarageReconPeriodScope => {
  const { from, to } = v2MonthRange(month);
  return { dateFrom: from, dateTo: to };
};
export const yearScope = (year: string): GarageReconPeriodScope => ({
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

const same = (a: GarageReconPeriodScope, from: string, to: string) =>
  a.dateFrom === from && a.dateTo === to;

/** Tên dễ đọc của một khoảng ngày: trọn tháng, trọn năm, còn lại ghi hai đầu. */
export function periodTitle(from: string, to: string, k: Translate) {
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

/** Tên của phiên đang điền dở: kỳ hoặc mã phiếu. */
export function sessionTitle(session: GarageReconWebSession, k: Translate) {
  const { dateFrom, dateTo, caseCodes } = session;
  if (dateFrom && dateTo) return periodTitle(dateFrom, dateTo, k);
  return caseCodes.length === 1
    ? k("drawer.caseTitle", { code: caseCodes[0] })
    : k("drawer.manyCases", { count: session.caseIds.length });
}

/** Phạm vi để mở lại; phiên nhiều phiếu rời không có đường mở trên web. */
export function sessionScope(
  session: GarageReconWebSession,
): GarageReconScope | null {
  const { dateFrom, dateTo, caseIds } = session;
  if (dateFrom && dateTo) return { dateFrom, dateTo };
  return caseIds.length === 1 ? { caseId: caseIds[0] } : null;
}
