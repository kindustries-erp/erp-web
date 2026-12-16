import type { GarageCaseDetail, GarageCaseQuotePayload } from "../../cases";
import type { GarageCaseEntryDraft } from "./garageCaseEntryDraft.helper";
import {
  activeGarageCaseLines,
  type GarageCaseEntryLineDraft,
} from "./garageCaseEntryLines.helper";
import {
  garageCaseQuoteDiscountAmount,
  type GarageCaseQuoteDraft,
} from "./garageCaseEntryQuote.helper";

export interface GarageCaseInvoicePartyTotals {
  preTax: number;
  tax: number;
  afterTax: number;
}

export interface GarageCaseInvoiceSplit {
  customer: GarageCaseInvoicePartyTotals;
  insurer: GarageCaseInvoicePartyTotals;
  deductible: number;
  penalty: number;
}

/** Tính tách Thành tiền trước thuế / Tiền thuế / Thành tiền sau thuế cho Khách hàng và Bảo hiểm. */
export function computeGarageCaseInvoiceSplit(
  record: GarageCaseDetail,
  quote: GarageCaseQuoteDraft,
  preTaxAmount: number,
  linesWithTax: number,
  hasInsurance: boolean,
): GarageCaseInvoiceSplit {
  const discount = garageCaseQuoteDiscountAmount(quote, preTaxAmount) ?? 0;
  const afterDiscount = Math.max(
    Math.round((preTaxAmount - discount) * 100) / 100,
    0,
  );
  const computedWithTax =
    preTaxAmount > 0
      ? Math.round(((linesWithTax * afterDiscount) / preTaxAmount) * 100) / 100
      : linesWithTax;
  const totalWithTax =
    preTaxAmount === 0 && linesWithTax === 0
      ? (record.totalAmountWithTax ?? 0)
      : computedWithTax;
  const deductible =
    typeof quote.deductibleAmount === "number" ? quote.deductibleAmount : 0;
  const penalty =
    typeof quote.penaltyAmount === "number" ? quote.penaltyAmount : 0;

  if (!hasInsurance) {
    const tax = Math.max(
      Math.round((totalWithTax - afterDiscount) * 100) / 100,
      0,
    );
    return {
      customer: { preTax: afterDiscount, tax, afterTax: totalWithTax },
      insurer: { preTax: 0, tax: 0, afterTax: 0 },
      deductible,
      penalty,
    };
  }

  const insurerAfterTax =
    typeof quote.insurerReceivableAmount === "number"
      ? quote.insurerReceivableAmount
      : (record.insurerReceivableAmount ?? 0);
  const customerAfterTax = Math.max(
    Math.round((totalWithTax - insurerAfterTax) * 100) / 100,
    0,
  );
  const ratio = totalWithTax > 0 ? afterDiscount / totalWithTax : 1;
  const insurerPreTax = Math.round(insurerAfterTax * ratio);
  const insurerTax = Math.max(
    Math.round((insurerAfterTax - insurerPreTax) * 100) / 100,
    0,
  );
  const customerPreTax = Math.max(
    Math.round((afterDiscount - insurerPreTax) * 100) / 100,
    0,
  );
  const customerTax = Math.max(
    Math.round((customerAfterTax - customerPreTax) * 100) / 100,
    0,
  );
  return {
    customer: {
      preTax: customerPreTax,
      tax: customerTax,
      afterTax: customerAfterTax,
    },
    insurer: {
      preTax: insurerPreTax,
      tax: insurerTax,
      afterTax: insurerAfterTax,
    },
    deductible,
    penalty,
  };
}

/** Có ít nhất một dòng nhập thuế suất lớn hơn 0. */
export const hasTaxedGarageCaseLine = (
  lines: ReadonlyArray<{ taxRate: number | null }>,
) => lines.some((line) => (line.taxRate ?? 0) > 0);

/** "Xuất hóa đơn" của phiếu đang lưu: xe bảo hiểm luôn bật; còn lại theo lựa chọn đã lưu hoặc có dòng thuế. */
export const resolveGarageCaseWantsInvoice = (record: GarageCaseDetail) =>
  Boolean(record.quoteDetail?.isInsuranceVehicle) ||
  (record.quoteDetail?.wantsInvoice ??
    hasTaxedGarageCaseLine(activeGarageCaseLines(record.services)));

/**
 * Đổi bảng hạng mục. Bảng từ chưa có thuế sang có thuế thì tự bật "Xuất hóa đơn"; người dùng vẫn tắt được,
 * và sửa tiếp các dòng sau đó không bật lại. Bỏ hết thuế không tự tắt.
 */
export function applyGarageCaseLinesChange(
  draft: GarageCaseEntryDraft,
  lines: GarageCaseEntryLineDraft[],
): GarageCaseEntryDraft {
  const turnedOn =
    !hasTaxedGarageCaseLine(draft.lines) && hasTaxedGarageCaseLine(lines);
  return {
    ...draft,
    lines,
    quote: turnedOn ? { ...draft.quote, wantsInvoice: true } : draft.quote,
  };
}

/**
 * Phần `wantsInvoice` cần gửi. Đã lưu lựa chọn thì chỉ gửi khi đổi. Chưa lưu: gửi khi khác giá trị lúc mở form hoặc
 * khác giá trị sẽ suy ra từ các dòng mới. Phiếu KGara chỉ xét vế sau, vì gửi `quote` sẽ khóa báo giá khỏi đồng bộ.
 */
export function buildGarageCaseInvoicePatch(
  record: GarageCaseDetail | undefined,
  draft: GarageCaseEntryDraft,
): Pick<GarageCaseQuotePayload, "wantsInvoice"> {
  const { wantsInvoice } = draft.quote;
  const stored = record?.quoteDetail?.wantsInvoice ?? null;
  const before = record ? resolveGarageCaseWantsInvoice(record) : false;
  const derived = hasTaxedGarageCaseLine(draft.lines);
  const changed =
    stored !== null
      ? wantsInvoice !== stored
      : wantsInvoice !== derived ||
        (record?.origin !== "KGARA_SYNC" && wantsInvoice !== before);
  return changed ? { wantsInvoice } : {};
}
