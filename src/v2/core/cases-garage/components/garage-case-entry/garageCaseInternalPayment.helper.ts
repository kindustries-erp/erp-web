import type { GarageCaseDetail, GarageCaseQuoteDetail } from "../../cases";
import {
  garageCaseQuoteDiscountAmount,
  garageCaseQuoteRateBase,
  type GarageCaseQuoteDraft,
} from "./garageCaseEntryQuote.helper";
import { activeGarageCaseLines } from "./garageCaseEntryLines.helper";

/**
 * Nội bộ thanh toán (field `generalCommissionAmount`): tiền xưởng chịu thay khách, trừ vào phần khách trả trước thuế
 * rồi mới tính thuế; bản thân khoản này không có thuế. Khớp `internal-payment.rules.ts` của erp-api. Phiếu cũ chưa lưu
 * lại (thiếu cờ `internalPaymentApplied`) giữ số cũ.
 */
type InternalValues = Pick<
  GarageCaseQuoteDraft,
  "generalCommissionAmount" | "internalPaymentApplied"
>;

const r2 = (value: number) => Math.round((value + Number.EPSILON) * 100) / 100;

/** Số đang trừ vào phần khách trả; phiếu chưa theo cách mới thì 0. */
export const garageCaseInternalPaid = (values: InternalValues): number =>
  values.internalPaymentApplied &&
  typeof values.generalCommissionAmount === "number"
    ? values.generalCommissionAmount
    : 0;

/** Số nội bộ thanh toán đã trừ trên phiếu đang lưu. */
export const savedGarageCaseInternalPaid = (record: {
  quoteDetail?: Pick<
    GarageCaseQuoteDetail,
    "generalCommissionAmount" | "internalPaymentApplied"
  > | null;
}): number =>
  record.quoteDetail?.internalPaymentApplied
    ? Number(record.quoteDetail.generalCommissionAmount ?? 0) || 0
    : 0;

/** Phần khách trả trước thuế khi chưa trừ nội bộ: mức cao nhất được nhập. Xe thường là cả phiếu sau chiết khấu. */
export function garageCaseInternalLimit(
  values: GarageCaseQuoteDraft,
  preTaxAmount: number,
): number {
  const discount = garageCaseQuoteDiscountAmount(values, preTaxAmount) ?? 0;
  const afterDiscount = Math.max(r2(preTaxAmount - discount), 0);
  return values.isInsuranceVehicle
    ? r2(afterDiscount - garageCaseQuoteRateBase(values, preTaxAmount))
    : afterDiscount;
}

export const isGarageCaseInternalOverLimit = (
  values: GarageCaseQuoteDraft,
  preTaxAmount: number,
): boolean =>
  garageCaseInternalPaid(values) >
  garageCaseInternalLimit(values, preTaxAmount);

/**
 * Bản nháp khi mở sửa: tính theo cách mới ngay, để lần lưu gửi lại số và server tính lại phiếu cũ. Giữ số cũ khi phiếu
 * chưa có hạng mục, hoặc phiếu ERP đã Hoàn thành và đã thu tiền (server chặn sửa báo giá, vẫn cho sửa ghi chú).
 */
export function startGarageCaseInternalPayment(
  record: GarageCaseDetail,
  quote: GarageCaseQuoteDraft,
): GarageCaseQuoteDraft {
  const locked =
    record.origin === "NATIVE" &&
    record.status === "COMPLETED" &&
    (record.paidAmount ?? 0) > 0;
  return locked || !activeGarageCaseLines(record.services).length
    ? quote
    : { ...quote, internalPaymentApplied: true };
}
