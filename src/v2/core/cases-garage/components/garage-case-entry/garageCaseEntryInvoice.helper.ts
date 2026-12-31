import type { GarageCaseDetail, GarageCaseQuotePayload } from "../../cases";
import type { GarageCaseEntryDraft } from "./garageCaseEntryDraft.helper";
import {
  activeGarageCaseLines,
  type GarageCaseEntryLineDraft,
} from "./garageCaseEntryLines.helper";
import {
  computeGarageCasePayers,
  type GarageCasePayerFigures,
} from "./garageCaseEntryPayers.helper";
import {
  garageCaseQuoteDiscountAmount,
  type GarageCaseQuoteDraft,
} from "./garageCaseEntryQuote.helper";
import { computeGarageCaseEntrySummary } from "./garageCaseEntrySummary.helper";
import { garageCaseInternalPaid } from "./garageCaseInternalPayment.helper";
import { computeGarageCaseUninsuredTotal } from "./garageCaseKgaraPricing.helper";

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

const partyTotals = ({
  preTax,
  tax,
  total,
}: GarageCasePayerFigures): GarageCaseInvoicePartyTotals => ({
  preTax,
  tax,
  afterTax: total,
});

/**
 * Tính tách Thành tiền trước thuế / Tiền thuế / Thành tiền sau thuế cho Khách hàng và Bảo hiểm. Có bảo hiểm thì dùng
 * chung `computeGarageCasePayers` với khung Bảo hiểm trả / Khách hàng trả để hai chỗ luôn khớp nhau.
 */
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
  const deductible =
    typeof quote.deductibleAmount === "number" ? quote.deductibleAmount : 0;
  const penalty =
    typeof quote.penaltyAmount === "number" ? quote.penaltyAmount : 0;

  if (!hasInsurance) {
    const totalWithTax = computeGarageCaseUninsuredTotal(
      record,
      quote,
      preTaxAmount,
      linesWithTax,
      afterDiscount,
    );
    // Hóa đơn ghi đúng số khách thực trả.
    const preTax = Math.max(afterDiscount - garageCaseInternalPaid(quote), 0);
    const tax = Math.max(Math.round((totalWithTax - preTax) * 100) / 100, 0);
    return {
      customer: { preTax, tax, afterTax: totalWithTax },
      insurer: { preTax: 0, tax: 0, afterTax: 0 },
      deductible,
      penalty,
    };
  }

  const payers = computeGarageCasePayers(
    computeGarageCaseEntrySummary(record, quote, preTaxAmount, linesWithTax),
    quote,
  );
  return {
    customer: partyTotals(payers.customer),
    insurer: partyTotals(payers.insurer),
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
 * khác giá trị sẽ suy ra từ các dòng mới, và luôn gửi khi là xe bảo hiểm. Phiếu KGara không phải xe bảo hiểm chỉ xét
 * vế khác dòng, vì gửi `quote` sẽ khóa báo giá khỏi đồng bộ.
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
  // Xe bảo hiểm: server chỉ tính thuế phần chia BH/khách và cho tạo hóa đơn nháp khi `wantsInvoice` đã lưu là true
  // (không tự suy từ dòng), trong khi UI khóa "Xuất hóa đơn" ở trạng thái bật nên người dùng không tự bật lại được.
  // Chưa lưu lựa chọn thì gửi rõ, kể cả phiếu KGara.
  const insuranceNeedsFlag =
    stored === null && wantsInvoice && Boolean(draft.quote.isInsuranceVehicle);
  return changed || insuranceNeedsFlag ? { wantsInvoice } : {};
}
