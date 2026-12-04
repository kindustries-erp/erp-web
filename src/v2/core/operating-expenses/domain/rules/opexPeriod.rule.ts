export interface OpexPeriod {
  year: number;
  month: number;
}

/** `MM/YYYY` */
export const formatOpexPeriod = (p: OpexPeriod) =>
  `${String(p.month).padStart(2, "0")}/${p.year}`;

/** `YYYY-MM` cho tham số `periodFrom`/`periodTo` của API */
export const toOpexPeriodParam = (p: OpexPeriod) =>
  `${p.year}-${String(p.month).padStart(2, "0")}`;

export const opexPeriodIndex = (p: OpexPeriod) => p.year * 12 + p.month - 1;

/** Hạn lặp mặc định: cùng tháng năm sau (+12 tháng), giống API. */
export const defaultRecurrenceUntil = (p: OpexPeriod): OpexPeriod => ({
  year: p.year + 1,
  month: p.month,
});

/** Số kỳ sẽ trải thêm sau kỳ hiện tại khi áp "kỳ này và các kỳ sau" (0 nếu hạn không sau kỳ). */
export const countRecurrencePeriods = (from: OpexPeriod, until: OpexPeriod) =>
  Math.max(0, opexPeriodIndex(until) - opexPeriodIndex(from));
