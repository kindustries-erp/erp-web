import type { TFunction } from "i18next";
import { calculatePercentage } from "./FinancialTreeReceivables.helper";
import type { FinancialTreeItem } from "./FinancialTree.type";
import {
  applyPaidAdjustment,
  type PayableAdjustment,
} from "../../../../../../utils/garageCasePayable";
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
    percentOfTotal: 100,
  };

  const childItems: FinancialTreeItem[] = [];

  // 1. Hóa đơn đầu vào (IN)
  const inInvoices = activeLinkedInvoices.filter((inv: any) => {
    const linkType = inv.linkType || inv.direction;
    return linkType === "IN";
  });

  inInvoices.forEach((inv: any) => {
    const invAmount = Number(inv.totalAmount || inv.invoice?.totalAmount || 0);
    const invNo = inv.invoiceNo || inv.invoice?.invoiceNo || "---";

    childItems.push({
      id: `inv-${inv.id || inv.invoiceId}`,
      rowType: "CHILD_ITEM",
      direction: "COST",
      title: `${t("cases.financials.invoiceIn", "HĐ Đầu vào")}${invNo !== "---" ? ` #${invNo}` : ""}`,
      subTitle: inv.invoiceDate || inv.invoice?.invoiceDate,
      iconType: "INVOICE",
      amount: invAmount,
      percentOfTotal: calculatePercentage(invAmount, payableAmount),
      date: inv.invoiceDate || inv.invoice?.invoiceDate,
      partnerName: inv.sellerName || inv.invoice?.sellerName || inv.partnerName,
      invoiceNo: invNo,
      isPending: Boolean(inv.isPending),
      sourceId: inv.id || inv.invoiceId,
      sourceType: "INVOICE",
    });
  });

  // 2. Các khoản chi tiền (Tiền mặt ngoài / Sao kê)
  paymentSettlements.forEach((s: any) => {
    const sAmount = Number(s.amount || 0);
    const isCash = s.sourceChannel === "OFF_SYSTEM_MANUAL";

    childItems.push({
      id: `set-${s.id}`,
      rowType: "CHILD_ITEM",
      direction: "COST",
      title: isCash
        ? t("cases.financials.channelCash", "Tiền mặt ngoài")
        : t("cases.financials.onSystem", "Sao kê / Hệ thống"),
      subTitle: s.transDate,
      iconType: isCash ? "CASH" : "BANK",
      amount: sAmount,
      percentOfTotal: calculatePercentage(sAmount, payableAmount),
      payer: "GARAGE",
      date: s.transDate,
      partnerName: s.partnerName || s.partner_name,
      note: s.note,
      isPending: Boolean(s.isPending),
      sourceId: s.id,
      sourceType: "SETTLEMENT",
    });
  });

  childItems.push(...buildPayableNoteItems(adjustment, payableAmount, t));

  return [parentItem, ...childItems];
}
