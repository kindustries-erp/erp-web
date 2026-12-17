import type { TFunction } from "i18next";
import type { PayableAdjustment } from "../../../../../../utils/garageCasePayable";
import { calculatePercentage } from "./FinancialTreeReceivables.helper";
import type { FinancialTreeItem } from "./FinancialTree.type";

/**
 * Dòng giải thích (không gỡ được, không có `sourceId`) cho phần đã chi không nằm trong danh sách
 * cấn trừ và phần chi phí chưa vào phải trả.
 */
export function buildPayableNoteItems(
  adjustment: PayableAdjustment,
  payableAmount: number,
  t: TFunction,
): FinancialTreeItem[] {
  const notes: [string, number | undefined, string, string][] = [
    [
      "cost_commission_paid",
      adjustment.commissionPaid,
      "cases.financials.commissionPaid",
      "Hoa hồng đã trả (đã tính vào đã chi)",
    ],
    [
      "cost_supplier_excess",
      adjustment.supplierExcess,
      "cases.financials.supplierExcessRow",
      "Chi vượt phần NCC (không tính vào đã chi)",
    ],
    [
      "cost_general_commission",
      adjustment.generalCommission,
      "cases.financials.generalCommissionRow",
      "HH chung (trong chi phí, chưa vào phải trả)",
    ],
  ];

  return notes
    .filter(([, amount]) => (Number(amount) || 0) > 0)
    .map(([id, amount, key, fallback]) => ({
      id,
      rowType: "CHILD_ITEM",
      direction: "COST",
      title: t(key, fallback),
      iconType: "CASH",
      isNote: true,
      amount: Number(amount),
      percentOfTotal: calculatePercentage(Number(amount), payableAmount),
    }));
}
