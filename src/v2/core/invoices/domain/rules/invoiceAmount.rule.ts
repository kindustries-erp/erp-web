import type {
  InvoiceComputedField,
  InvoiceLineItem,
  InvoiceRow,
} from "../invoice.types";

/** Bị thay thế (4) và bị hủy (6) không còn giá trị nên không cộng vào tổng. */
const UNCOUNTED_TAX_STATUSES = new Set(["4", "6"]);

export const isCountedTaxStatus = (
  status: number | string | null | undefined,
): boolean => !UNCOUNTED_TAX_STATUSES.has(String(status ?? ""));

export const isCountedInvoice = (
  row: Pick<InvoiceRow, "isCounted" | "taxInvoiceStatus">,
): boolean => row.isCounted ?? isCountedTaxStatus(row.taxInvoiceStatus);

type InvoiceAmounts = Pick<
  InvoiceRow,
  "preVat" | "preVatAmount" | "discountAmount" | "grossAmount"
>;

/** Tiền hàng trước chiết khấu. */
export const resolveInvoiceGross = (row: InvoiceAmounts): number =>
  row.grossAmount ??
  (row.preVatAmount ?? row.preVat) + (row.discountAmount ?? 0);

export type InvoiceLineAmounts = Pick<
  InvoiceLineItem,
  "preVatAmount" | "vatAmount" | "totalAmount"
>;

const negative = (value: number): number => -Math.abs(value) || 0;

/** Số tiền của dòng theo dấu cộng tổng: hóa đơn gốc ghi dòng chiết khấu số dương nhưng tổng trừ đi. */
export function toSignedLineAmounts(item: InvoiceLineItem): InvoiceLineAmounts {
  const isDiscount = item.lineKind === "DISCOUNT";
  const sign = (value: number) => (isDiscount ? negative(value) : value);
  return {
    preVatAmount: sign(item.preVatAmount),
    vatAmount: sign(item.vatAmount),
    totalAmount: sign(item.totalAmount),
  };
}

/**
 * Chênh lệch giữa tổng các dòng và tổng hóa đơn; 0 nếu chỉ lệch do làm tròn
 * (mỗi dòng tối đa nửa đồng, sàn 2 đồng).
 */
export function invoiceLinesDifference(
  items: InvoiceLineItem[],
  invoiceTotal: number,
): number {
  if (items.length === 0) return 0;
  const sum = items.reduce(
    (acc, item) => acc + toSignedLineAmounts(item).totalAmount,
    0,
  );
  const difference = Math.round((sum - invoiceTotal) * 100) / 100;
  return Math.abs(difference) <= Math.max(2, items.length / 2) ? 0 : difference;
}

export const isComputedField = (
  item: InvoiceLineItem,
  field: InvoiceComputedField,
): boolean => item.computedFields.includes(field);

export const countComputedFields = (items: InvoiceLineItem[]): number =>
  items.reduce((sum, item) => sum + item.computedFields.length, 0);
