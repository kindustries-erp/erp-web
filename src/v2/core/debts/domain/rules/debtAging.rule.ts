import type { DebtAmounts } from "../types/debtGroup.types";
import type { DebtAgingHorizon } from "../types/debtAnalytics.types";

/** Sắc thái hiển thị theo mức rủi ro (không dùng màu xanh dương). */
export type DebtTone = "emerald" | "slate" | "orange" | "amber" | "rose";

/** Cột tuổi nợ trên dòng công nợ, theo thứ tự tăng dần. */
export const DEBT_AGING_BUCKETS = [
  "aging0_30",
  "aging31_60",
  "aging61_90",
  "agingOver90",
] as const;
export type DebtAgingBucket = (typeof DEBT_AGING_BUCKETS)[number];

const BUCKET_TONE: Record<DebtAgingBucket, DebtTone> = {
  aging0_30: "emerald",
  aging31_60: "orange",
  aging61_90: "amber",
  agingOver90: "rose",
};

/** Nhóm tuổi nợ của số ngày (âm coi như 0). Cùng ranh giới với API: 0–30, 31–60, 61–90, > 90. */
export function debtAgingBucketOf(days: number): DebtAgingBucket {
  const d = Number.isFinite(days) ? Math.max(0, Math.floor(days)) : 0;
  if (d <= 30) return "aging0_30";
  if (d <= 60) return "aging31_60";
  if (d <= 90) return "aging61_90";
  return "agingOver90";
}

export const debtAgingTone = (bucket: DebtAgingBucket): DebtTone =>
  BUCKET_TONE[bucket];

/** Sắc thái theo số ngày tuổi nợ (dùng cho badge cột tuổi nợ). */
export const debtAgingToneOfDays = (days: number): DebtTone =>
  debtAgingTone(debtAgingBucketOf(days));

/** Số tiền quá hạn (> 30 ngày) của một dòng. */
export const debtOverdueAmount = (
  row: Pick<DebtAmounts, "aging31_60" | "aging61_90" | "agingOver90">,
): number => row.aging31_60 + row.aging61_90 + row.agingOver90;

/** Tỷ lệ đã thanh toán (%), 1 chữ số thập phân; tổng 0 thì 0. */
export function debtPaidRate(
  row: Pick<DebtAmounts, "totalAmount" | "paidAmount">,
): number {
  if (!row.totalAmount) return 0;
  return Math.round((row.paidAmount / row.totalAmount) * 1000) / 10;
}

const HORIZON_TONE: Record<DebtAgingHorizon, DebtTone> = {
  nextWeekDue: "emerald",
  nextMonthDue: "slate",
  overdue31To60: "orange",
  overdue61To90: "amber",
  criticalOverdue90Plus: "rose",
};

export const debtHorizonTone = (horizon: DebtAgingHorizon): DebtTone =>
  HORIZON_TONE[horizon];
