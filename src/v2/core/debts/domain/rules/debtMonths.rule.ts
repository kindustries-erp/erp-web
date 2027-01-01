import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import type { DebtMonth, DebtMonthAmounts } from "../types/debtAnalytics.types";

type Sides = Pick<DebtMonth, "receivable" | "payable">;
type SideOf<P extends Record<string, number>> = DebtMonthAmounts & {
  remainingBy: P;
};

const EMPTY: DebtMonthAmounts = {
  total: 0,
  paid: 0,
  remaining: 0,
  caseCount: 0,
};
const EMPTY_SIDES: Sides = {
  receivable: { ...EMPTY, remainingBy: { customer: 0, insurer: 0 } },
  payable: {
    ...EMPTY,
    remainingBy: { parts: 0, outsource: 0, commission: 0, unclassified: 0 },
  },
};

const addParts = <P extends Record<string, number>>(a: P, b: P): P =>
  Object.fromEntries(
    Object.entries(a).map(([key, value]) => [key, value + b[key]]),
  ) as P;

const add = <P extends Record<string, number>>(
  a: SideOf<P>,
  b: SideOf<P>,
): SideOf<P> => ({
  total: a.total + b.total,
  paid: a.paid + b.paid,
  remaining: a.remaining + b.remaining,
  caseCount: a.caseCount + b.caseCount,
  remainingBy: addParts(a.remainingBy, b.remainingBy),
});

/** Dòng tổng của bảng công nợ theo tháng; bằng số tổng của Tổng quan vì API trả đủ mọi tháng. */
export const sumDebtMonths = (months: DebtMonth[]): Sides =>
  months.reduce<Sides>(
    (sum, m) => ({
      receivable: add(sum.receivable, m.receivable),
      payable: add(sum.payable, m.payable),
    }),
    EMPTY_SIDES,
  );

/** Tiền ở bảng tháng làm tròn đồng: phần khách và bảo hiểm trên sổ nợ có thể lẻ dưới 1 đồng. */
export const formatDebtMonthAmount = (value: number): string =>
  formatAmount(Math.round(value));
