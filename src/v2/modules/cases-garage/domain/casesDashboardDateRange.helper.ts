import {
  endOfMonth,
  endOfWeek,
  format,
  startOfMonth,
  startOfWeek,
  subMonths,
} from "date-fns";

export interface DateRange {
  date_from: string;
  date_to: string;
}

/** Khoảng ngày YYYY-MM-DD cho kỳ Tháng này / Tuần này / Hôm nay. */
export function getKpiPeriodDateRange(
  period: "month" | "week" | "day",
  now: Date = new Date(),
): DateRange {
  if (period === "day") {
    const dayStr = format(now, "yyyy-MM-dd");
    return { date_from: dayStr, date_to: dayStr };
  }
  if (period === "week") {
    return {
      date_from: format(startOfWeek(now, { weekStartsOn: 1 }), "yyyy-MM-dd"),
      date_to: format(endOfWeek(now, { weekStartsOn: 1 }), "yyyy-MM-dd"),
    };
  }
  return {
    date_from: format(startOfMonth(now), "yyyy-MM-dd"),
    date_to: format(endOfMonth(now), "yyyy-MM-dd"),
  };
}

/** Khoảng ngày YYYY-MM-DD cho tháng được chọn trên Phễu ("ALL" = 6 tháng gần nhất). */
export function getFunnelMonthDateRange(
  selectedMonth: string,
  availableMonths: string[] = [],
  now: Date = new Date(),
): DateRange {
  if (selectedMonth === "ALL") {
    const sorted = [...availableMonths].sort();
    const oldest = sorted[0] ?? format(subMonths(now, 5), "yyyy-MM");
    const newest = sorted[sorted.length - 1] ?? format(now, "yyyy-MM");
    const [ny, nm] = newest.split("-").map(Number);
    return {
      date_from: `${oldest}-01`,
      date_to: format(endOfMonth(new Date(ny, nm - 1, 1)), "yyyy-MM-dd"),
    };
  }
  const [year, month] = selectedMonth.split("-").map(Number);
  const target = new Date(year, month - 1, 1);
  return {
    date_from: format(startOfMonth(target), "yyyy-MM-dd"),
    date_to: format(endOfMonth(target), "yyyy-MM-dd"),
  };
}
