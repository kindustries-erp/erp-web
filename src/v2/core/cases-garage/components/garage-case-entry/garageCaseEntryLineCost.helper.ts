import type { GarageCaseLine, GarageCaseOrigin } from "../../cases";

/**
 * Ý nghĩa `partsCost` của dòng theo nguồn phiếu (khớp `lineCost` ở API):
 * phiếu nhập ở ERP (NATIVE) lưu tổng vốn của dòng, phiếu KGara lưu đơn giá vốn.
 * Bảng nhập luôn hiện đơn giá vốn.
 */
export const isGarageLineCostTotal = (origin?: GarageCaseOrigin) =>
  origin !== "KGARA_SYNC";

const r2 = (value: number) => Math.round(value * 100) / 100;

/**
 * Tiền gia công lấy từ bút toán KGara (dòng không có giá vốn riêng): chỉ xem, không sửa ở ERP.
 * Trả về `null` khi tiền GCN là giá vốn của dòng hoặc dòng không phải GCN.
 */
export const garageLineLedgerOutsource = (
  line?: Pick<GarageCaseLine, "partsCost" | "outsourceCost">,
): number | null =>
  line && !line.partsCost ? line.outsourceCost || null : null;

/** Đơn giá vốn của dòng đang lưu; chưa có giá vốn thì `null`. */
export function garageLineUnitCost(
  line: Pick<GarageCaseLine, "partsCost" | "quantity">,
  origin?: GarageCaseOrigin,
): number | null {
  if (line.partsCost === null || line.partsCost === undefined) return null;
  if (!isGarageLineCostTotal(origin)) return line.partsCost;
  return r2(line.partsCost / (line.quantity || 1));
}

/**
 * `partsCost` gửi lên từ đơn giá vốn trên bảng; trống là không gửi (xóa giá vốn).
 * Giá vốn không đổi so với dòng gốc thì tính từ số đang lưu (đổi SL thì theo tỷ lệ), tránh lệch làm tròn.
 */
export function garageLinePartsCost(
  draft: { unitCost: number | null; quantity: number | null },
  origin?: GarageCaseOrigin,
  original?: GarageCaseLine,
): number | undefined {
  if (draft.unitCost === null) return undefined;
  if (!isGarageLineCostTotal(origin)) return draft.unitCost;
  const quantity = draft.quantity ?? 1;
  if (
    original &&
    original.partsCost !== null &&
    draft.unitCost === garageLineUnitCost(original, origin)
  )
    return r2((original.partsCost * quantity) / (original.quantity || 1));
  return r2(draft.unitCost * quantity);
}
