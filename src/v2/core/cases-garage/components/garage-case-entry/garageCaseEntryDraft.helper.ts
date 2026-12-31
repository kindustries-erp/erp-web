import type {
  GarageCaseConfigPayload,
  GarageCaseCreatePayload,
  GarageCaseDetail,
  GarageCaseEntrySavePlan,
} from "../../cases";
import {
  buildGarageCaseCreateHeader,
  buildGarageCaseHeaderPayload,
  createEmptyGarageCaseHeaderDraft,
  createGarageCaseHeaderDraft,
  validateGarageCaseHeaderDraft,
  type GarageCaseHeaderDraft,
  type GarageCaseHeaderKey,
} from "./garageCaseEntryHeader.helper";
import { buildGarageCaseInvoicePatch } from "./garageCaseEntryInvoice.helper";
import {
  activeGarageCaseLines,
  buildGarageCaseLinePayload,
  buildGarageCaseLinesPlan,
  createNewGarageCaseLineDraft,
  isBlankGarageCaseLine,
  createGarageCaseLineDraft,
  sumGarageEntryLinesBeforeTax,
  validateGarageCaseLineDrafts,
  type GarageCaseEntryLineDraft,
} from "./garageCaseEntryLines.helper";
import { findGarageCaseTaxErrorLines } from "./garageCaseEntryTax.helper";
import {
  isGarageCaseInternalOverLimit,
  startGarageCaseInternalPayment,
} from "./garageCaseInternalPayment.helper";
import {
  buildGarageCaseQuotePayload,
  createEmptyGarageCaseQuoteDraft,
  createGarageCaseQuoteDraft,
  validateGarageCaseQuoteDraft,
  type GarageCaseQuoteDraft,
  type GarageCaseQuoteKey,
} from "./garageCaseEntryQuote.helper";

/** Bản nháp nhập liệu của một phiếu: đầu phiếu, thông tin báo giá và bảng hạng mục. */
export interface GarageCaseEntryDraft {
  header: GarageCaseHeaderDraft;
  quote: GarageCaseQuoteDraft;
  lines: GarageCaseEntryLineDraft[];
}

export interface GarageCaseEntryErrors {
  header: GarageCaseHeaderKey[];
  quote: GarageCaseQuoteKey[];
  /** Khóa dòng sai. */
  lines: string[];
  /** Khóa dòng sai thuế suất khi xuất hóa đơn; không có thì bỏ trống. */
  taxLines?: string[];
}

export function createGarageCaseEntryDraft(
  record: GarageCaseDetail,
): GarageCaseEntryDraft {
  return {
    header: createGarageCaseHeaderDraft(record),
    quote: startGarageCaseInternalPayment(
      record,
      createGarageCaseQuoteDraft(record),
    ),
    lines: activeGarageCaseLines(record.services).map((line) =>
      createGarageCaseLineDraft(line, record.origin),
    ),
  };
}

/** Body `quote`: field báo giá đã đổi và lựa chọn xuất hóa đơn; không đổi gì thì `undefined`. */
function buildQuote(
  record: GarageCaseDetail | undefined,
  draft: GarageCaseEntryDraft,
) {
  const quote = {
    ...buildGarageCaseQuotePayload(record, draft.quote),
    ...buildGarageCaseInvoicePatch(record, draft),
  };
  return Object.keys(quote).length ? quote : undefined;
}

/** Những gì cần gửi khi lưu; `config` là phần cấu hình ERP ở cột phải (nếu có đổi). */
export function buildGarageCaseEntrySavePlan(
  record: GarageCaseDetail,
  draft: GarageCaseEntryDraft,
  config?: GarageCaseConfigPayload,
): GarageCaseEntrySavePlan {
  return {
    header: buildGarageCaseHeaderPayload(record, draft.header),
    ...buildGarageCaseLinesPlan(record.services, draft.lines, record.origin),
    quote: buildQuote(record, draft),
    config: config && Object.keys(config).length ? config : undefined,
  };
}

/** Lần lưu này có đổi báo giá hoặc hạng mục. */
export const isGarageCaseEntryPlanPriced = (plan: GarageCaseEntrySavePlan) =>
  Boolean(plan.quote) ||
  plan.removedLineIds.length > 0 ||
  plan.changedLines.length > 0 ||
  plan.addedLines.length > 0;

/**
 * Phần người dùng tự đổi, bỏ phần gửi lại Nội bộ thanh toán của phiếu cũ: để biết có phải hỏi khi đóng và có phải kiểm
 * tra thuế suất hay không.
 */
export const buildGarageCaseUserPlan = (
  record: GarageCaseDetail,
  draft: GarageCaseEntryDraft,
  config?: GarageCaseConfigPayload,
): GarageCaseEntrySavePlan => {
  const internalPaymentApplied = Boolean(
    record.quoteDetail?.internalPaymentApplied,
  );
  const quote = { ...draft.quote, internalPaymentApplied };
  return buildGarageCaseEntrySavePlan(record, { ...draft, quote }, config);
};

export const isGarageCaseEntryPlanEmpty = (plan: GarageCaseEntrySavePlan) =>
  !plan.header && !plan.config && !isGarageCaseEntryPlanPriced(plan);

/**
 * Bản nháp phiếu mới: đầu phiếu (có thể điền sẵn, ví dụ từ phiếu tiếp nhận) và một dòng trống để nhập ngay.
 * Ngày báo giá mặc định là lúc mở form (như "Ngày BG" của KGara), trừ khi nguồn điền sẵn đã có.
 */
export function createNewGarageCaseEntryDraft(
  prefill: Partial<Record<GarageCaseHeaderKey, unknown>> = {},
  now: Date = new Date(),
): GarageCaseEntryDraft {
  return {
    header: createEmptyGarageCaseHeaderDraft({
      ...prefill,
      issuedAt: prefill.issuedAt ?? now.toISOString(),
    }),
    quote: createEmptyGarageCaseQuoteDraft(),
    lines: [createNewGarageCaseLineDraft(0)],
  };
}

/** Body tạo phiếu: đầu phiếu và báo giá (bỏ ô trống), hạng mục (bỏ dòng trống) đánh số từ 1. */
export function buildGarageCaseCreatePayload(
  draft: GarageCaseEntryDraft,
): GarageCaseCreatePayload {
  const payload: GarageCaseCreatePayload = buildGarageCaseCreateHeader(
    draft.header,
  );
  const quote = buildQuote(undefined, draft);
  if (quote) payload.quote = quote;
  const lines = draft.lines.filter((line) => !isBlankGarageCaseLine(line));
  if (lines.length)
    payload.services = lines.map((line, i) =>
      buildGarageCaseLinePayload(line, i + 1),
    );
  return payload;
}

/**
 * `record` cho biết nguồn phiếu (SĐT bắt buộc với phiếu nhập ở ERP; báo giá luôn được kiểm tra).
 * `checkTax` tắt khi lần lưu không đụng báo giá hay hạng mục: phiếu cũ thiếu thuế vẫn sửa được ghi chú, đầu phiếu.
 */
export function validateGarageCaseEntryDraft(
  draft: GarageCaseEntryDraft,
  record?: Pick<GarageCaseDetail, "origin"> &
    Partial<Pick<GarageCaseDetail, "services">>,
  checkTax = true,
): GarageCaseEntryErrors | null {
  const header = validateGarageCaseHeaderDraft(draft.header, record);
  const quote = validateGarageCaseQuoteDraft(draft.quote);
  const preTaxAmount = sumGarageEntryLinesBeforeTax(
    record?.services,
    draft.lines,
  );
  if (
    !quote.includes("generalCommissionAmount") &&
    isGarageCaseInternalOverLimit(draft.quote, preTaxAmount)
  )
    quote.push("generalCommissionAmount");
  const lines = validateGarageCaseLineDrafts(draft.lines);
  const taxLines = checkTax ? findGarageCaseTaxErrorLines(draft, record) : [];
  return header.length || quote.length || lines.length || taxLines.length
    ? { header, quote, lines, ...(taxLines.length ? { taxLines } : {}) }
    : null;
}
