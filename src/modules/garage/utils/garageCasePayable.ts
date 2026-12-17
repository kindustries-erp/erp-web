/**
 * Phải trả của vụ việc V1, cùng công thức với API: chi phí hiển thị đã gồm HH chung, còn công nợ
 * phải trả tạm chưa gồm khoản đó (chờ kế toán xác nhận).
 */
/** HH chung API đã cộng vào `chiPhi`; phiếu chưa ghi nhận chi phí thì không có gì để trừ. */
export function getCaseGeneralCommission(item: any): number {
  if (item?.chiPhi == null) return 0;
  return Number(item?.kgaraCommissions?.general) || 0;
}

export function getCasePayableAmount(item: any, fallbackCost = 0): number {
  const cost = Number(item?.chiPhi ?? item?.rawData?.ChiPhi ?? fallbackCost);
  return Math.max(0, (cost || 0) - getCaseGeneralCommission(item));
}

export function getCasePaidCost(item: any): number {
  return Number(item?.tienDaChi ?? item?.rawData?.TienDaChi ?? 0) || 0;
}

export function getCaseRemainingPayable(item: any, fallbackCost = 0): number {
  return Math.max(
    0,
    getCasePayableAmount(item, fallbackCost) - getCasePaidCost(item),
  );
}

/** Phần "đã chi" không nằm trong danh sách cấn trừ, lấy từ tóm tắt tài chính của API. */
export interface PayableAdjustment {
  generalCommission?: number;
  commissionPaid?: number;
  supplierExcess?: number;
}

export function readPayableAdjustment(summary: any): PayableAdjustment {
  const payments = summary?.breakdown?.payments;
  return {
    generalCommission:
      summary?.payableCost == null
        ? 0
        : Math.max(
            0,
            (Number(summary.targetCost) || 0) - Number(summary.payableCost),
          ),
    commissionPaid: Number(payments?.commissionPaid) || 0,
    supplierExcess: Number(payments?.supplierExcess) || 0,
  };
}

/** Đã chi = chi theo cấn trừ + hoa hồng đã trả − phần chi vượt phần nhà cung cấp. */
export function applyPaidAdjustment(
  settled: number,
  adjustment: PayableAdjustment = {},
): number {
  return Math.max(
    0,
    settled +
      (adjustment.commissionPaid || 0) -
      (adjustment.supplierExcess || 0),
  );
}

/**
 * HH chung cần trừ khỏi tổng chi phí đang hiện để ra phải trả. Có tóm tắt tài chính của API thì lấy
 * `payableCost` làm chuẩn (tổng chi phí đang hiện − phải trả của API), vì dữ liệu chi tiết `/cases/:id`
 * không có `chiPhi` nên không biết tổng chi phí đã gồm HH chung hay chưa. Chưa có tóm tắt thì theo dòng.
 */
export function resolveGeneralCommissionAdjustment(
  totalCostAmount: number,
  summary: any,
  caseData: any,
): number {
  if (summary?.payableCost != null && totalCostAmount > 0) {
    return Math.max(0, totalCostAmount - Number(summary.payableCost));
  }
  return getCaseGeneralCommission(caseData);
}
