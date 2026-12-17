import type { GarageCaseDetail } from "../../cases";
import {
  garageCaseQuoteDiscountAmount,
  garageCaseQuoteRateBase,
  type GarageCaseQuoteDraft,
} from "./garageCaseEntryQuote.helper";

/** Thuế suất mặc định (%) khi tính thuế phần chia bảo hiểm mà các dòng không có VAT (khớp erp-api). */
export const GARAGE_CASE_DEFAULT_INSURANCE_VAT_RATE = 8;

const r2 = (value: number) => Math.round((value + Number.EPSILON) * 100) / 100;
const amount = (value: string | number | null) =>
  typeof value === "number" ? value : 0;

/** Cờ tính thuế phần chia bảo hiểm/khách; chưa chọn thì theo "Khách muốn xuất hóa đơn". */
export const resolveGarageCaseInsuranceSplitWithTax = (
  draft: Pick<GarageCaseQuoteDraft, "insuranceSplitWithTax" | "wantsInvoice">,
): boolean => draft.insuranceSplitWithTax ?? draft.wantsInvoice;

export interface GarageCaseInsuranceFigures {
  /** Phiếu KGara: tổng, BH trả, khách trả lấy theo KGara, không tự tính. */
  fromKgara: boolean;
  withTax: boolean;
  /** Thuế suất áp dụng (%), 0 khi không tính thuế. */
  ratePercent: number;
  afterDiscount: number;
  deductions: number;
  afterPenalty: number;
  totalWithTax: number;
  insurer: number;
  customer: number;
}

/**
 * Phân bổ tiền xe bảo hiểm (cùng công thức `priceNativeQuote` của erp-api):
 * tổng = (1) sau chiết khấu × (1 + thuế), BH trả = (3) sau chế tài × (1 + thuế), khách trả phần còn lại.
 * Thuế theo VAT bình quân của dòng; dòng không có VAT thì 8%. Phiếu KGara giữ số KGara.
 */
export function computeGarageCaseInsuranceFigures(
  record: Pick<
    GarageCaseDetail,
    | "origin"
    | "totalAmountWithTax"
    | "insurerReceivableAmount"
    | "customerReceivableAmount"
  >,
  values: GarageCaseQuoteDraft,
  preTaxAmount: number,
  linesWithTax: number,
): GarageCaseInsuranceFigures {
  const discount = garageCaseQuoteDiscountAmount(values, preTaxAmount) ?? 0;
  const afterDiscount = Math.max(r2(preTaxAmount - discount), 0);
  const deductions =
    amount(values.deductibleAmount) + amount(values.penaltyAmount);
  const afterPenalty = garageCaseQuoteRateBase(values, preTaxAmount);
  const base = { afterDiscount, deductions, afterPenalty };

  if (record.origin === "KGARA_SYNC") {
    const totalWithTax = record.totalAmountWithTax ?? 0;
    const hasDraftInsurer =
      typeof values.insurerReceivableAmount === "number" &&
      values.insurerReceivableAmount !== record.insurerReceivableAmount;
    const insurer = hasDraftInsurer
      ? (values.insurerReceivableAmount as number)
      : (record.insurerReceivableAmount ?? 0);
    const customer = hasDraftInsurer
      ? Math.max(0, r2(totalWithTax - insurer))
      : (record.customerReceivableAmount ?? r2(totalWithTax - insurer));
    return {
      ...base,
      fromKgara: true,
      withTax: totalWithTax > afterDiscount,
      ratePercent: 0,
      totalWithTax,
      insurer,
      customer,
    };
  }

  const withTax = resolveGarageCaseInsuranceSplitWithTax(values);
  const lineRatio = preTaxAmount > 0 ? linesWithTax / preTaxAmount : 1;
  const ratio = !withTax
    ? 1
    : lineRatio > 1
      ? lineRatio
      : 1 + GARAGE_CASE_DEFAULT_INSURANCE_VAT_RATE / 100;
  const totalWithTax = r2(afterDiscount * ratio);
  const insurer = r2(afterPenalty * ratio);
  return {
    ...base,
    fromKgara: false,
    withTax,
    ratePercent: r2((ratio - 1) * 100),
    totalWithTax,
    insurer,
    customer: r2(totalWithTax - insurer),
  };
}
