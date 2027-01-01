import type { GarageCaseDetail } from "../../cases";
import { computeGarageCaseInsuranceFigures } from "./garageCaseInsuranceSplit.helper";
import {
  garageCaseQuoteDiscountAmount,
  type GarageCaseQuoteDraft,
} from "./garageCaseEntryQuote.helper";
import { computeGarageCaseUninsuredTotal } from "./garageCaseKgaraPricing.helper";

const r2 = (v: number) => Math.round((v + Number.EPSILON) * 100) / 100;

export interface GarageCaseSummaryFigures {
  discount: number;
  displayRate: number | null;
  afterDiscount: number;
  totalTax: number;
  /** Số phải thu: bảo hiểm và khách, không gồm nội bộ thanh toán. */
  totalWithTax: number;
  /** Nội bộ thanh toán, không có thuế. */
  internalPaid: number;
  /** Tổng phiếu: số phải thu cộng nội bộ thanh toán. */
  grandTotal: number;
  fromKgara: boolean;
  insurerRate: number;
  insurerPreTax: number;
  insurerTax: number;
  insurerAfterTax: number;
  customerPreTax: number;
  customerTax: number;
  customerAfterTax: number;
}

/** Tính toàn bộ số liệu trước thuế / thuế / sau thuế cho bảng Điều chỉnh & Phân bổ. */
export function computeGarageCaseEntrySummary(
  record: GarageCaseDetail,
  values: GarageCaseQuoteDraft,
  preTaxAmount: number,
  linesWithTax: number,
): GarageCaseSummaryFigures {
  const discount = garageCaseQuoteDiscountAmount(values, preTaxAmount) ?? 0;
  const storedRate =
    typeof values.discountRate === "number" ? values.discountRate : null;
  const displayRate =
    storedRate !== null
      ? storedRate
      : discount > 0 && preTaxAmount > 0
        ? Math.round((discount / preTaxAmount) * 10000) / 100
        : null;

  const figures = computeGarageCaseInsuranceFigures(
    record,
    values,
    preTaxAmount,
    linesWithTax,
  );
  const { afterDiscount, internalPaid } = figures;
  const totalWithTax = values.isInsuranceVehicle
    ? figures.totalWithTax
    : computeGarageCaseUninsuredTotal(
        record,
        values,
        preTaxAmount,
        linesWithTax,
        afterDiscount,
      );
  const totalTax = Math.max(
    r2(totalWithTax - (afterDiscount - internalPaid)),
    0,
  );

  const insurerRate = figures.withTax ? figures.ratePercent : 0;
  const insurerPreTax = figures.fromKgara
    ? insurerRate > 0
      ? r2(figures.insurer / (1 + insurerRate / 100))
      : figures.insurer
    : figures.afterPenalty;
  const insurerTax = Math.max(r2(figures.insurer - insurerPreTax), 0);
  const customerPreTax = Math.max(
    r2(afterDiscount - insurerPreTax - internalPaid),
    0,
  );
  const customerTax = Math.max(r2(figures.customer - customerPreTax), 0);

  return {
    discount,
    displayRate,
    afterDiscount,
    totalTax,
    totalWithTax,
    internalPaid,
    grandTotal: r2(totalWithTax + internalPaid),
    fromKgara: figures.fromKgara,
    insurerRate,
    insurerPreTax,
    insurerTax,
    insurerAfterTax: figures.insurer,
    customerPreTax,
    customerTax,
    customerAfterTax: figures.customer,
  };
}

function applySplitPreTaxAmounts(
  values: GarageCaseQuoteDraft,
  targetCustomerPreTax: number,
  targetInsurerPreTax: number,
  insurerRate: number,
  fromKgara: boolean,
): GarageCaseQuoteDraft {
  const deductible =
    typeof values.deductibleAmount === "number" ? values.deductibleAmount : 0;
  const nextDeductible =
    targetCustomerPreTax >= deductible ? deductible : targetCustomerPreTax;
  const nextPenalty =
    targetCustomerPreTax >= deductible
      ? r2(targetCustomerPreTax - deductible)
      : 0;
  return {
    ...values,
    deductibleAmount: nextDeductible || null,
    penaltyAmount: nextPenalty || null,
    ...(fromKgara
      ? {
          insurerReceivableAmount: r2(
            targetInsurerPreTax * (1 + insurerRate / 100),
          ),
        }
      : {}),
  };
}

/** Nhập Miễn thường hoặc Chế tài → tự tính lại Bảo hiểm trả (và cập nhật draft cho cả phiếu đã lưu). */
export function applyDeductionChange(
  values: GarageCaseQuoteDraft,
  key: "deductibleAmount" | "penaltyAmount",
  nextVal: number | null,
  afterDiscount: number,
  insurerRate: number,
  fromKgara: boolean,
): GarageCaseQuoteDraft {
  const next = { ...values, [key]: nextVal };
  if (!fromKgara) return next;
  const ded =
    typeof next.deductibleAmount === "number" ? next.deductibleAmount : 0;
  const pen = typeof next.penaltyAmount === "number" ? next.penaltyAmount : 0;
  const insurerPreTax = Math.max(0, r2(afterDiscount - ded - pen));
  return {
    ...next,
    insurerReceivableAmount: r2(insurerPreTax * (1 + insurerRate / 100)),
  };
}

/** Nhập phần Bảo hiểm trả (trước thuế) → tự tính Khách hàng trả và đồng bộ Miễn thường/Chế tài. */
export function applyInsurerPreTaxChange(
  values: GarageCaseQuoteDraft,
  nextInsurerPreTax: number | null,
  afterDiscount: number,
  insurerRate: number,
  fromKgara: boolean,
): GarageCaseQuoteDraft {
  const insurer = Math.min(
    Math.max(r2(nextInsurerPreTax ?? 0), 0),
    afterDiscount,
  );
  const customer = Math.max(0, r2(afterDiscount - insurer));
  return applySplitPreTaxAmounts(
    values,
    customer,
    insurer,
    insurerRate,
    fromKgara,
  );
}

/** Nhập phần Khách hàng trả (trước thuế) → tự tính Bảo hiểm trả và đồng bộ Miễn thường/Chế tài. */
export function applyCustomerPreTaxChange(
  values: GarageCaseQuoteDraft,
  nextCustomerPreTax: number | null,
  afterDiscount: number,
  insurerRate: number,
  fromKgara: boolean,
): GarageCaseQuoteDraft {
  const customer = Math.min(
    Math.max(r2(nextCustomerPreTax ?? 0), 0),
    afterDiscount,
  );
  const insurer = Math.max(0, r2(afterDiscount - customer));
  return applySplitPreTaxAmounts(
    values,
    customer,
    insurer,
    insurerRate,
    fromKgara,
  );
}
