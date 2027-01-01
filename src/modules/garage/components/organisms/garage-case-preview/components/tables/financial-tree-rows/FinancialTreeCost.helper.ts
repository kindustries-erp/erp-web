import type { TFunction } from "i18next";
import type { FinancialTreeItem } from "./FinancialTree.type";
import {
  applyPaidAdjustment,
  type PayableAdjustment,
} from "../../../../../../utils/garageCasePayable";
import { buildReconciledItems } from "./FinancialTreeReconcile.helper";
import { buildPayableNoteItems } from "./FinancialTreePayableNotes.helper";

export function buildCostTreeItems(
  totalCostAmount: number,
  activeSettlements: any[] = [],
  activeLinkedInvoices: any[] = [],
  t: TFunction,
  adjustment: PayableAdjustment = {},
): FinancialTreeItem[] {
  const paymentSettlements = activeSettlements.filter((s: any) => {
    const type = s.settlementType || s.settlement_type;
    return type === "PAYMENT";
  });

  const settled = paymentSettlements.reduce(
    (sum, s) => sum + (Number(s.amount) || 0),
    0,
  );
  const totalPaid = applyPaidAdjustment(settled, adjustment);
  const payableAmount = Math.max(
    0,
    totalCostAmount - (adjustment.generalCommission || 0),
  );
  const remaining = Math.max(0, payableAmount - totalPaid);

  const parentItem: FinancialTreeItem = {
    id: "cost_total",
    rowType: "PARENT_TARGET",
    direction: "COST",
    title: t("cases.financials.totalCostTitle", "Tổng phải trả vụ việc"),
    iconType: "TARGET_COST",
    targetAmount: payableAmount,
    amount: payableAmount,
    settledAmount: totalPaid,
    remainingAmount: remaining,
  };

  const inInvoices = activeLinkedInvoices.filter(
    (inv: any) => (inv.linkType || inv.direction) === "IN",
  );

  return [
    parentItem,
    ...buildReconciledItems({
      direction: "COST",
      settlements: paymentSettlements,
      invoices: inInvoices,
      unpaid: remaining > 0,
      t,
    }),
    ...buildPayableNoteItems(adjustment, t),
  ];
}
