import type { InvoiceDirection } from "@/v2/core/invoices";

/** CUSTOMER: phải thu (hóa đơn bán ra); SUPPLIER: phải trả (hóa đơn mua vào). */
export type InvoiceDebtPartnerType = "CUSTOMER" | "SUPPLIER";

/** Công nợ của một đối tác, tính từ hóa đơn V2 trong chi nhánh đang xem. */
export interface InvoiceDebt {
  /** MST; đối tác không có MST thì là `NAME:<tên>` */
  id: string;
  taxCode: string | null;
  partnerName: string | null;
  invoiceCount: number;
  totalAmount: number;
  paidAmount: number;
  balanceAmount: number;
  /** Số ngày của hóa đơn còn nợ lâu nhất; `null` = đã trả hết */
  maxAgingDays: number | null;
  /** yyyy-MM-dd */
  lastInvoiceDate: string | null;
}

/** Đối tác đang mở trong drawer chi tiết, kèm tab (phải thu hay phải trả) đã bấm. */
export interface InvoiceDebtDrawerTarget {
  partnerType: InvoiceDebtPartnerType;
  row: InvoiceDebt;
}

export const debtDirection = (
  type: InvoiceDebtPartnerType,
): InvoiceDirection => (type === "SUPPLIER" ? "IN" : "OUT");

/** Phần trăm đã thanh toán, 0 đến 100; `null` khi tổng hóa đơn không dương. */
export const debtPaidPercent = (
  row: Pick<InvoiceDebt, "totalAmount" | "paidAmount">,
): number | null =>
  row.totalAmount > 0
    ? Math.min(100, Math.max(0, (row.paidAmount / row.totalAmount) * 100))
    : null;
