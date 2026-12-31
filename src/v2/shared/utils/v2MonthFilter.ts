import { useV2UiSettingsStore } from "@/v2/shared/stores/useV2UiSettingsStore";
import type { V2DateRange, V2TableQuery } from "@/v2/shared/types/v2-table";
import { currentV2Period, v2MonthRange, v2PeriodUnit } from "./v2Period";
import { getZonedWallClockDate } from "./v2TimezoneHelper";

/** Khóa cột Kỳ (`headerFilter.month`) dùng chung cho các bảng V2 và API v2. */
export const V2_PERIOD_DATE_KEY = "periodDate";

/** Tháng hiện tại `yyyy-MM` theo múi giờ cài đặt, cùng cách tính preset "Tháng này" của bộ chọn ngày. */
export const currentV2Month = (now: Date = new Date()): string =>
  currentV2Period(
    "month",
    getZonedWallClockDate(now, useV2UiSettingsStore.getState().timezone),
  );

/** Khoảng ngày của cột `columnKey` có đúng trọn tháng `month` không. */
export const isV2MonthFilter = (
  query: Partial<V2TableQuery>,
  month: string | null,
  columnKey: string = V2_PERIOD_DATE_KEY,
): boolean => {
  const range = query.dateRanges?.[columnKey];
  if (!month || !range) return false;
  const { from, to } = v2MonthRange(month);
  return range.from === from && range.to === to;
};

/** Đổi khoảng ngày của cột `columnKey` sang trọn tháng `month`, giữ điều kiện khác. */
export const withV2MonthFilter = (
  query: Partial<V2TableQuery>,
  month: string,
  columnKey: string = V2_PERIOD_DATE_KEY,
): Partial<V2TableQuery> => ({
  ...query,
  dateRanges: { ...query.dateRanges, [columnKey]: v2MonthRange(month) },
});

/**
 * Điều kiện ngày khi từ tab Tổng quan sang bảng: đang xem theo tháng thì lọc Kỳ trọn tháng,
 * theo quý hoặc năm thì lọc khoảng ngày trên cột `dateKey`.
 */
export const v2PeriodDateRanges = (
  period: string,
  range: V2DateRange,
  dateKey: string,
): Record<string, V2DateRange> =>
  v2PeriodUnit(period) === "month"
    ? { [V2_PERIOD_DATE_KEY]: v2MonthRange(period) }
    : { [dateKey]: { from: range.from, to: range.to } };
