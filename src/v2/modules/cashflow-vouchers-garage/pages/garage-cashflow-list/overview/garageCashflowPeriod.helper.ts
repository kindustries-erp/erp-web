import type { V2DateRangeValue } from "@/v2/shared/components/molecules/v2-date-picker";
import {
  addV2Days,
  resolveV2Period,
  v2DaysBetween,
  v2MonthRange,
  type V2PeriodRange,
} from "@/v2/shared/utils/v2Period";

const pad = (n: number) => String(n).padStart(2, "0");
const iso = (d: Date) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

const display = (value?: string) =>
  value ? value.slice(0, 10).split("-").reverse().join("/") : "…";

/** Kỳ dạng `01/12/2026 – 31/12/2026` cho tooltip tab. */
export const formatPeriod = ({ from, to }: V2DateRangeValue) =>
  `${display(from)} – ${display(to)}`;

/** Kỳ mặc định của tab Tổng quan: từ đầu tháng đến cuối tháng hiện tại (giờ máy). */
export function currentMonthRange(now: Date = new Date()): V2DateRangeValue {
  const from = new Date(now.getFullYear(), now.getMonth(), 1);
  const to = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  return { from: iso(from), to: iso(to) };
}

/** Tuần hiện tại, từ thứ Hai đến Chủ nhật (giờ máy). */
export function currentWeekRange(now: Date = new Date()): V2DateRangeValue {
  const monday = now.getDate() - ((now.getDay() + 6) % 7);
  const from = new Date(now.getFullYear(), now.getMonth(), monday);
  const to = new Date(now.getFullYear(), now.getMonth(), monday + 6);
  return { from: iso(from), to: iso(to) };
}

/** Khoảng ngắn `07/12 – 13/12` cho tiêu đề nhóm trong tooltip. */
export const formatShortPeriod = ({ from, to }: V2DateRangeValue) =>
  `${display(from).slice(0, 5)} – ${display(to).slice(0, 5)}`;

/**
 * Khoảng để so sánh với kỳ đang chọn. Trọn tháng thì so tháng trước, khoảng khác thì so khoảng liền trước
 * cùng số ngày. Kỳ đang chạy chỉ so cùng số ngày đầu. Thiếu đầu hoặc cuối kỳ thì `null`.
 */
export function resolveComparePeriod(
  { from, to }: V2DateRangeValue,
  now: Date = new Date(),
): V2PeriodRange | null {
  if (!from || !to || from > to) return null;
  const month = from.slice(0, 7);
  const full = v2MonthRange(month);
  if (from === full.from && to === full.to) return resolveV2Period(month, now);
  const today = iso(now);
  const running = from <= today && today < to;
  const end = running ? today : to;
  const compareFrom = addV2Days(from, -(v2DaysBetween(from, to) + 1));
  return {
    from,
    to: end,
    compareFrom,
    compareTo: addV2Days(compareFrom, v2DaysBetween(from, end)),
  };
}
