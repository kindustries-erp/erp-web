import type { TFunction } from "i18next";
import { formatNumber } from "../../../GarageCasePreview.helper";
import type { FinancialTreeItem } from "./FinancialTree.type";
import { buildReconciledItems } from "./FinancialTreeReconcile.helper";

const INSURER_NAME =
  /bảo hiểm|bảo việt|pti|pvi|bic|mic|pjico|vbi|bhhk|liberty/i;

const payerOfInvoice = (inv: any): "KH" | "BH" =>
  inv.payer === "BH" ||
  inv.isInsurance === true ||
  INSURER_NAME.test(
    `${inv.buyerName || inv.invoice?.buyerName || inv.partnerName || ""} ${inv.note || ""}`,
  )
    ? "BH"
    : "KH";

export function buildReceivablesTreeItems(
  caseData: any,
  activeSettlements: any[] = [],
  activeLinkedInvoices: any[] = [],
  t: TFunction,
): FinancialTreeItem[] {
  const rawData = caseData?.rawData;
  const khAmount = Number(
    rawData?.TienThanhToanKH ?? caseData?.tienThanhToanKh ?? 0,
  );
  const bhAmount = Number(
    rawData?.TienThanhToanBH ?? caseData?.tienThanhToanBh ?? 0,
  );
  const totalTargetRevenue = Number(
    caseData?.tienCoThue ?? rawData?.TongTienThanhToan ?? khAmount + bhAmount,
  );

  // HH chung nằm trong tổng phiếu nhưng tạm chưa thuộc khách hàng hay bảo hiểm
  const unassignedAmount = Number(caseData?.phaiThuChuaPhanBen) || 0;
  let subTitle: string | undefined;
  if (bhAmount > 0 || unassignedAmount > 0) {
    subTitle = `${t("cases.quotePreview.fin.payerKH", "KH")}: ${formatNumber(khAmount)} ₫ • ${t("cases.quotePreview.fin.payerBH", "BH")}: ${formatNumber(bhAmount)} ₫`;
  }
  if (unassignedAmount > 0) {
    subTitle += ` • ${t("cases.quotePreview.fin.unassignedGeneral", "HH chung chưa phân bên")}: ${formatNumber(unassignedAmount)} ₫`;
  }

  const receiptSettlements = activeSettlements.filter((s: any) => {
    const type = s.settlementType || s.settlement_type;
    return type === "RECEIPT";
  });

  const totalCollected = receiptSettlements.reduce(
    (sum, s) => sum + (Number(s.amount) || 0),
    0,
  );
  const remaining = Math.max(0, totalTargetRevenue - totalCollected);

  const parentItem: FinancialTreeItem = {
    id: "receivable_total",
    rowType: "PARENT_TARGET",
    direction: "REVENUE",
    title: t("cases.quotePreview.fin.totalReceivable", "Tổng phải thu vụ việc"),
    subTitle,
    iconType: "TARGET_REVENUE",
    targetAmount: totalTargetRevenue,
    amount: totalTargetRevenue,
    settledAmount: totalCollected,
    remainingAmount: remaining,
  };

  const outInvoices = activeLinkedInvoices.filter(
    (inv: any) => (inv.linkType || inv.direction) === "OUT",
  );

  return [
    parentItem,
    ...buildReconciledItems({
      direction: "REVENUE",
      settlements: receiptSettlements,
      invoices: outInvoices,
      unpaid: remaining > 0,
      payerOfInvoice,
      t,
    }),
  ];
}
