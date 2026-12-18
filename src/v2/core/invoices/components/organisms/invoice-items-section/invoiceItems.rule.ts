import type { InvoiceLineItem } from "../../../domain/invoice.types";

/** Dòng chỉ ghi chú trên hóa đơn (không số lượng, đơn giá, thành tiền). */
export const isInvoiceNoteLine = (item: InvoiceLineItem): boolean =>
  !item.quantity &&
  !item.unitPrice &&
  !item.preVatAmount &&
  !item.discountAmount;

/** Chỉ hiện cột Chiết khấu khi có ít nhất một dòng được chiết khấu. */
export const hasInvoiceLineDiscount = (items: InvoiceLineItem[]): boolean =>
  items.some((item) => item.discountAmount !== 0);

/** Thuế suất lưu dạng 0.08 (Cổng) hoặc 8 (XML): quy về phần trăm. -1 (KCT), -2 (KTT) giữ nguyên. */
export const toVatPercent = (rate: number | null): number | null =>
  rate !== null && rate > 0 && rate < 1
    ? Number((rate * 100).toFixed(2))
    : rate;

/** Số lượng, đơn giá lưu 4 chữ số thập phân; không làm tròn khi hiển thị. */
export const formatInvoiceLineNumber = (value: number | null): string =>
  value === null
    ? "—"
    : value.toLocaleString("vi-VN", { maximumFractionDigits: 4 });
