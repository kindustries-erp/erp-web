import type { DebtDirection, DebtGroupBy } from "@/v2/core/debts";

/** Nhóm công nợ đang mở trong drawer (xe, khách hoặc đối tượng) cùng chiều nợ mở từ đâu. */
export interface SelectedDebtGroup {
  direction: DebtDirection;
  groupBy: DebtGroupBy;
  groupKey: string;
  label: string;
}
