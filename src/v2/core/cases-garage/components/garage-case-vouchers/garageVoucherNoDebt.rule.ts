import type { GarageVoucherType } from "./garageCaseVoucherDraft.helper";

/** Vì sao phiếu dịch vụ không có khoản nào để chọn. */
export enum GarageVoucherNoDebtReason {
  /** Chưa hoàn thành nên chưa ghi công nợ. */
  NOT_COMPLETED = "notCompleted",
  /** Đã hoàn thành mà không có khoản hợp loại phiếu, nội dung đang chọn. */
  COMPLETED = "completed",
  CANCELLED = "cancelled",
  /** Không biết trạng thái (mở lại phiếu thu chi cũ, vào từ màn khác). */
  UNKNOWN = "unknown",
}

const REASON_BY_STATUS: Readonly<Record<string, GarageVoucherNoDebtReason>> = {
  INTAKE: GarageVoucherNoDebtReason.NOT_COMPLETED,
  QUOTED: GarageVoucherNoDebtReason.NOT_COMPLETED,
  IN_PROGRESS: GarageVoucherNoDebtReason.NOT_COMPLETED,
  COMPLETED: GarageVoucherNoDebtReason.COMPLETED,
  CANCELLED: GarageVoucherNoDebtReason.CANCELLED,
};

/** `caseStatus` là mã trạng thái phiếu dịch vụ (`CaseStatus` ở erp-api). */
export const garageVoucherNoDebtReason = (
  caseStatus: string | null | undefined,
): GarageVoucherNoDebtReason =>
  REASON_BY_STATUS[caseStatus ?? ""] ?? GarageVoucherNoDebtReason.UNKNOWN;

/** Khóa câu giải thích dưới ô nhập một số tiền, trong `v2.garageCaseVouchers.debtLines`. */
export const garageVoucherNoDebtHintKey = (
  voucherType: GarageVoucherType,
  caseStatus: string | null | undefined,
): string => `noDebt.${voucherType}.${garageVoucherNoDebtReason(caseStatus)}`;
