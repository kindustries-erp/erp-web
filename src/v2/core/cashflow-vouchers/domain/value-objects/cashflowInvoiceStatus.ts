/**
 * Trạng thái hóa đơn của dòng tiền (khớp API `invoiceStatus`); trống là chưa khai.
 * - HAS: đã có hóa đơn / chứng từ (cờ 1).
 * - NONE: chốt không có hóa đơn (cờ 0).
 * - PENDING: trả trước / nhận trước, chắc chắn sẽ có hóa đơn (cờ 1).
 */
export const CASHFLOW_INVOICE_STATUSES = ["HAS", "NONE", "PENDING"] as const;
export type CashflowInvoiceStatus = (typeof CASHFLOW_INVOICE_STATUSES)[number];

export const isCashflowInvoiceStatus = (
  value: unknown,
): value is CashflowInvoiceStatus =>
  (CASHFLOW_INVOICE_STATUSES as readonly unknown[]).includes(value);

/** Dòng cũ chỉ có `hasInvoice`: suy ra trạng thái để hiển thị. */
export const invoiceStatusOf = (record: {
  invoiceStatus?: string | null;
  hasInvoice?: boolean | null;
}): CashflowInvoiceStatus | null =>
  isCashflowInvoiceStatus(record.invoiceStatus)
    ? record.invoiceStatus
    : record.hasInvoice === true
      ? "HAS"
      : record.hasInvoice === false
        ? "NONE"
        : null;
