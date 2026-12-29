import type { InvoiceOffsetCandidate } from "../../../domain/invoiceStock";

export const SUBSTITUTE_PREFIX =
  "v2.inventoryMovements.invoiceStock.substitute";
const P = SUBSTITUTE_PREFIX;
export const num = (value: number) =>
  Number(value ?? 0).toLocaleString("vi-VN");
type Translate = (key: string, fallback?: string) => string;

export interface InvoiceSubstituteValue {
  substitute: boolean;
  receiptLineId: string;
  qty: string;
  /** Món ghi trên hóa đơn đã chọn; trống là tự tạo theo tên trên dòng hóa đơn */
  invoiceItemCode?: string;
}

/** Nhãn một dòng phiếu nhập trong ô chọn: số phiếu, nhà cung cấp, phần còn bù và phần đã xuất kho */
export const candidateLabel = (c: InvoiceOffsetCandidate, t: Translate) =>
  [
    c.receiptNo,
    c.supplierName ?? "—",
    `${t(`${P}.remaining`, "còn")} ${num(c.maxOffsetQty)}`,
    ...(c.issuedQty
      ? [`${t(`${P}.issued`, "đã xuất")} ${num(c.issuedQty)}`]
      : []),
  ].join(" · ");

/** Số bù tối đa của một lựa chọn: không vượt dòng hóa đơn và phần còn bù được của dòng phiếu nhập */
export const maxOffsetQty = (
  lineQty: number,
  candidate?: InvoiceOffsetCandidate,
) => (candidate ? Math.min(Number(lineQty), candidate.maxOffsetQty) : 0);

/** Số bù hợp lệ: đã chọn phiếu nhập thì phải lớn hơn 0 và không vượt trần */
export function isSubstituteValid(
  value: InvoiceSubstituteValue,
  lineQty: number,
  candidates?: InvoiceOffsetCandidate[],
) {
  if (!value.substitute || !value.receiptLineId) return true;
  const qty = Number(value.qty);
  const max = maxOffsetQty(
    lineQty,
    candidates?.find((c) => c.id === value.receiptLineId),
  );
  return Number.isFinite(qty) && qty > 0 && qty <= max;
}
