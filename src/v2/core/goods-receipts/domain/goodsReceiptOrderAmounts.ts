import { GoodsReceiptStatus, type GoodsReceiptFormValue } from "./goodsReceipt";

/** So tiền hàng của phiếu với đơn mua */
export interface GoodsReceiptOrderAmounts {
  /** Tiền hàng đặt trên đơn */
  ordered: number;
  /** Đã nhận ở các phiếu khác */
  receivedElsewhere: number;
  receipt: number;
  /** Còn chưa nhận; âm khi nhận với giá cao hơn đơn */
  remaining: number;
}

/**
 * Số liệu cho dòng so sánh với đơn mua. Trả null khi phiếu nhận đủ cả đơn (hai số bằng nhau, không cần so),
 * khi phiếu đã hủy, hoặc khi không có đơn.
 */
export function compareReceiptWithOrder(
  form: Pick<
    GoodsReceiptFormValue,
    "orderGoodsAmount" | "orderReceivedAmount" | "totalAmount" | "status"
  >,
): GoodsReceiptOrderAmounts | null {
  const ordered = form.orderGoodsAmount;
  if (ordered === null || form.status === GoodsReceiptStatus.CANCELLED) {
    return null;
  }
  const receipt = Number(form.totalAmount) || 0;
  if (Math.abs(ordered - receipt) < 1) return null;
  // Phiếu đã nhập kho thì số đã nhận của đơn gồm cả phiếu này
  const receivedElsewhere =
    form.status === GoodsReceiptStatus.POSTED
      ? Math.max(0, form.orderReceivedAmount - receipt)
      : form.orderReceivedAmount;
  return {
    ordered,
    receivedElsewhere,
    receipt,
    remaining: ordered - receivedElsewhere - receipt,
  };
}

/** Phiếu nháp của đơn mua chỉ gõ tên nhà cung cấp mà chưa chọn trong danh mục: chưa nhập kho được */
export const isReceiptSupplierMissing = (
  form: Pick<
    GoodsReceiptFormValue,
    "sourceOrderId" | "supplierId" | "supplierFromOrder" | "status"
  >,
): boolean =>
  form.status === GoodsReceiptStatus.DRAFT &&
  Boolean(form.sourceOrderId) &&
  !form.supplierFromOrder &&
  !form.supplierId;
