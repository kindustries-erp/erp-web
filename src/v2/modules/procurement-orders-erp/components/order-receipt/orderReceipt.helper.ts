import type {
  OrderErpDetail,
  OrderInvoiceStatus,
} from "../../api/orderReceiptApi";

const num = (value: number | string | null | undefined): number => {
  const n = Number(value ?? 0);
  return Number.isFinite(n) ? n : 0;
};

export interface PendingReceiptLine {
  id: string;
  name: string;
  isAsset: boolean;
  remaining: number;
}

/** Dòng còn phải nhận. Chi phí kèm theo không nhận riêng: đã cộng vào giá gốc tài sản. */
export const pendingReceiptLines = (
  order: Pick<OrderErpDetail, "lines">,
): PendingReceiptLine[] =>
  order.lines
    .filter((l) => l.lineType === "ASSET" || l.lineType === "SERVICE")
    .map((l) => ({
      id: l.id,
      name: l.itemName ?? "",
      isAsset: l.lineType === "ASSET",
      remaining: num(l.qtyOrdered) - num(l.qtyFulfilled),
    }))
    .filter((l) => l.remaining > 0);

export const activeAcceptances = (order: OrderErpDetail) =>
  (order.acceptances ?? []).filter((a) => !a.isVoided);

/** Đơn đã gắn hóa đơn hoặc đã nhận theo một tình trạng thì giữ tình trạng đó, tránh nằm ở hai sổ. */
export const lockedInvoiceStatus = (
  order: OrderErpDetail,
): OrderInvoiceStatus | null =>
  order.supplierInvoiceId
    ? "PENDING"
    : (activeAcceptances(order)[0]?.invoiceStatus ?? null);

/** Số lượng nhận hợp lệ: từ 0 tới phần còn lại, tài sản phải nguyên. */
export const isValidReceiptQty = (
  line: PendingReceiptLine,
  qty: number | null,
): boolean =>
  qty !== null &&
  qty >= 0 &&
  qty <= line.remaining &&
  (!line.isAsset || Number.isInteger(qty));
