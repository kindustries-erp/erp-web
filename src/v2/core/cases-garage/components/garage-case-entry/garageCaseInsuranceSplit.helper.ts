import type { GarageCaseDetail } from "../../cases";
import {
  createGarageCaseQuoteDraft,
  garageCaseQuoteDiscountAmount,
  garageCaseQuoteRateBase,
  type GarageCaseQuoteDraft,
} from "./garageCaseEntryQuote.helper";
import { sumGarageEntryLinesTotals } from "./garageCaseEntryLines.helper";
import {
  garageCaseUnassignedAmount,
  resolveGarageCaseLinesWithTax,
  usesSavedKgaraAmounts,
} from "./garageCaseKgaraPricing.helper";

import { garageCaseInternalPaid } from "./garageCaseInternalPayment.helper";

const r2 = (value: number) => Math.round((value + Number.EPSILON) * 100) / 100;
const amount = (value: string | number | null) =>
  typeof value === "number" ? value : 0;

/** Cờ tính thuế phần chia bảo hiểm/khách; chưa chọn thì theo "Khách muốn xuất hóa đơn". */
export const resolveGarageCaseInsuranceSplitWithTax = (
  draft: Pick<GarageCaseQuoteDraft, "insuranceSplitWithTax" | "wantsInvoice">,
): boolean => draft.insuranceSplitWithTax ?? draft.wantsInvoice;

export interface GarageCaseInsuranceFigures {
  /** Phiếu KGara chưa đổi gì về tiền: tổng, BH trả, khách trả lấy theo số đang lưu, không tự tính. */
  fromKgara: boolean;
  withTax: boolean;
  /** Thuế suất áp dụng (%), 0 khi không tính thuế. */
  ratePercent: number;
  /** Phải dùng thuế suất mặc định nhưng chưa có (chưa tải được cài đặt): các số có thuế đang thiếu thuế. */
  missingVatRate: boolean;
  afterDiscount: number;
  deductions: number;
  afterPenalty: number;
  /** Nội bộ thanh toán đã trừ khỏi phần khách trả trước thuế (không có thuế). */
  internalPaid: number;
  /** Số phải thu: bảo hiểm và khách, không gồm nội bộ thanh toán. */
  totalWithTax: number;
  insurer: number;
  customer: number;
}

/**
 * Phân bổ tiền xe bảo hiểm (cùng công thức `priceNativeQuote` của erp-api):
 * tổng phải thu = (sau chiết khấu − nội bộ thanh toán) × (1 + thuế), BH trả = sau chế tài × (1 + thuế), khách trả
 * phần còn lại.
 * Thuế theo VAT bình quân của dòng; dòng không có VAT thì theo `record.defaultVatRate` (cài đặt Thuế suất VAT). Phiếu KGara chưa đổi gì thì giữ số đang lưu, đang
 * sửa tiền thì tính lại như server sẽ tính khi lưu.
 */
export function computeGarageCaseInsuranceFigures(
  record: GarageCaseDetail,
  values: GarageCaseQuoteDraft,
  preTaxAmount: number,
  linesWithTax: number,
): GarageCaseInsuranceFigures {
  const discount = garageCaseQuoteDiscountAmount(values, preTaxAmount) ?? 0;
  const afterDiscount = Math.max(r2(preTaxAmount - discount), 0);
  const deductions =
    amount(values.deductibleAmount) + amount(values.penaltyAmount);
  const afterPenalty = garageCaseQuoteRateBase(values, preTaxAmount);
  const internalPaid = garageCaseInternalPaid(values);
  const collectable = r2(afterDiscount - internalPaid);
  const base = { afterDiscount, deductions, afterPenalty, internalPaid };

  if (usesSavedKgaraAmounts(record, values, preTaxAmount, linesWithTax)) {
    const totalWithTax = record.totalAmountWithTax ?? 0;
    const insurer = record.insurerReceivableAmount ?? 0;
    const customer =
      record.customerReceivableAmount ?? r2(totalWithTax - insurer);
    return {
      ...base,
      fromKgara: true,
      withTax: totalWithTax > collectable,
      ratePercent: 0,
      missingVatRate: false,
      totalWithTax,
      insurer,
      customer,
    };
  }

  const withTax = resolveGarageCaseInsuranceSplitWithTax(values);
  const lineRatio =
    preTaxAmount > 0
      ? resolveGarageCaseLinesWithTax(
          record,
          values,
          preTaxAmount,
          linesWithTax,
        ) / preTaxAmount
      : 1;
  const ratio = !withTax
    ? 1
    : lineRatio > 1
      ? lineRatio
      : 1 + (record.defaultVatRate ?? 0) / 100;
  const totalWithTax = Math.max(r2(collectable * ratio), 0);
  const insurer = r2(afterPenalty * ratio);
  return {
    ...base,
    fromKgara: false,
    withTax,
    ratePercent: r2((ratio - 1) * 100),
    missingVatRate:
      withTax && lineRatio <= 1 && (record.defaultVatRate ?? null) === null,
    totalWithTax,
    insurer,
    customer: Math.max(
      0,
      r2(totalWithTax - insurer - garageCaseUnassignedAmount(record, values)),
    ),
  };
}

/** Bản in của phiếu cần thuế suất mặc định mà chưa có: không được in vì tiền thuế sẽ ra 0. */
export function isGarageCaseVatRateMissing(record: GarageCaseDetail): boolean {
  const values = createGarageCaseQuoteDraft(record);
  if (!values.isInsuranceVehicle) return false;
  const { beforeTax, withTax } = sumGarageEntryLinesTotals(record.services);
  return computeGarageCaseInsuranceFigures(record, values, beforeTax, withTax)
    .missingVatRate;
}
