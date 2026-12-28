import {
  DEBT_EXCESS_KINDS,
  type DebtAnalyticsSummary,
  type DebtExcessKind,
} from "../types/debtAnalytics.types";

export interface DebtExcessTotal {
  amount: number;
  count: number;
}

/** Số tiền và số phiếu của một loại thu/chi vượt; `null` khi API chưa trả. */
export function debtExcessTotal(
  summary: DebtAnalyticsSummary | undefined,
  kind: DebtExcessKind,
): DebtExcessTotal | null {
  if (!summary) return null;
  const [amount, count] = {
    "over-collected": [summary.overCollected, summary.overCollectedCount],
    "over-paid": [summary.overPaid, summary.overPaidCount],
    "supplier-excess": [summary.supplierExcess, summary.supplierExcessCount],
  }[kind];
  return amount === undefined ? null : { amount, count: count ?? 0 };
}

/** API có trả số thu/chi vượt không (API cũ thì ẩn cả hàng thẻ). */
export const hasDebtExcess = (summary: DebtAnalyticsSummary | undefined) =>
  DEBT_EXCESS_KINDS.some((kind) => debtExcessTotal(summary, kind) !== null);

export const parseDebtExcessKind = (
  value: string | null,
): DebtExcessKind | null =>
  DEBT_EXCESS_KINDS.find((kind) => kind === value) ?? null;
