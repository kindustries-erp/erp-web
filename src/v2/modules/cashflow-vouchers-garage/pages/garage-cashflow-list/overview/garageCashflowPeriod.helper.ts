import type { V2DateRangeValue } from "@/v2/shared/components/molecules/v2-date-picker";

const pad = (n: number) => String(n).padStart(2, "0");
const iso = (d: Date) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** Kỳ mặc định của tab Tổng quan: từ đầu tháng đến cuối tháng hiện tại (giờ máy). */
export function currentMonthRange(now: Date = new Date()): V2DateRangeValue {
  const from = new Date(now.getFullYear(), now.getMonth(), 1);
  const to = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  return { from: iso(from), to: iso(to) };
}
