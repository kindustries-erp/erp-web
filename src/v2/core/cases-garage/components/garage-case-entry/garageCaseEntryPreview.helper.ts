import type {
  GarageCaseDetail,
  GarageCaseLine,
  GarageCaseOrigin,
  GarageCaseQuoteDetail,
} from "../../cases";
import type { GarageCaseEntryDraft } from "./garageCaseEntryDraft.helper";
import {
  buildGarageCaseCreateHeader,
  GARAGE_CASE_HEADER_FIELDS,
} from "./garageCaseEntryHeader.helper";
import {
  garageLineLedgerOutsource,
  garageLinePartsCost,
  garageLineUnitCost,
  isGarageLineCostTotal,
} from "./garageCaseEntryLineCost.helper";
import {
  activeGarageCaseLines,
  computeGarageEntryLineAmount,
  isBlankGarageCaseLine,
  isGarageServiceDraft,
  type GarageCaseEntryLineDraft,
} from "./garageCaseEntryLines.helper";
import {
  GARAGE_CASE_QUOTE_FIELDS,
  garageCaseQuoteDiscountAmount,
} from "./garageCaseEntryQuote.helper";
import { computeGarageCaseEntrySummary } from "./garageCaseEntrySummary.helper";
import { garageCaseInternalPaid } from "./garageCaseInternalPayment.helper";

const r2 = (value: number) => Math.round(value * 100) / 100;
const text = (value: string) => value.trim() || null;

function toPreviewLine(
  draft: GarageCaseEntryLineDraft,
  index: number,
  original: GarageCaseLine | undefined,
  origin: GarageCaseOrigin,
): GarageCaseLine {
  const { beforeTax, withTax } = computeGarageEntryLineAmount(draft, original);
  const costKept =
    original !== undefined &&
    draft.quantity === original.quantity &&
    draft.unitCost === garageLineUnitCost(original, origin);
  const partsCost = garageLinePartsCost(draft, origin, original) ?? null;
  const cost = isGarageLineCostTotal(origin)
    ? partsCost
    : r2((partsCost ?? 0) * (draft.quantity || 1));
  const ledger = garageLineLedgerOutsource(original);
  const isOutsourced = isGarageServiceDraft(draft) && draft.isOutsourced;
  return {
    ...(original ?? ({} as GarageCaseLine)),
    id: draft.lineId ?? draft.key,
    lineNumber: index + 1,
    externalDeletedAt: null,
    productTypeCode: text(draft.productTypeCode),
    productCode: text(draft.productCode),
    productName: text(draft.productName),
    description: text(draft.description),
    unitName: text(draft.unitName),
    warehouseCode: text(draft.warehouseCode),
    quantity: draft.quantity,
    unitPrice: draft.unitPrice,
    taxRate: draft.taxRate,
    lineDiscountAmount: draft.lineDiscountAmount,
    lineDiscountRate: original?.lineDiscountRate ?? null,
    laborHours: draft.laborHours,
    // Bản in tính thành tiền trước chiết khấu dòng từ cột này.
    amountBeforeTax: r2(beforeTax + (draft.lineDiscountAmount ?? 0)),
    amountWithTax: withTax,
    partsCost,
    // Giá vốn đã đổi thì bỏ tổng vốn đang lưu, bản in tính lại từ đơn giá vốn.
    totalCost: costKept ? original.totalCost : null,
    isOutsourced: isOutsourced || ledger !== null,
    outsourceCost: ledger ?? (isOutsourced ? cost || null : null),
  };
}

/**
 * Phiếu xem trước dựng từ bản nháp đang nhập (chưa lưu), để in báo giá ngay. Số tổng tính như server:
 * chiết khấu cả phiếu theo % hoặc số tiền, VAT chia theo tỷ lệ từng dòng sau chiết khấu.
 */
export function buildGarageCaseDraftPreview(
  record: GarageCaseDetail,
  draft: GarageCaseEntryDraft,
): GarageCaseDetail {
  const header = buildGarageCaseCreateHeader(draft.header) as Record<
    string,
    unknown
  >;
  const headerValues = Object.fromEntries(
    GARAGE_CASE_HEADER_FIELDS.map(({ key }) => [key, header[key] ?? null]),
  );

  const byId = new Map(
    activeGarageCaseLines(record.services).map((line) => [line.id, line]),
  );
  const services = draft.lines
    .filter((line) => !isBlankGarageCaseLine(line))
    .map((line, index) =>
      toPreviewLine(
        line,
        index,
        line.lineId ? byId.get(line.lineId) : undefined,
        record.origin,
      ),
    );

  const amounts = draft.lines.map((line) =>
    computeGarageEntryLineAmount(
      line,
      line.lineId ? byId.get(line.lineId) : undefined,
    ),
  );
  const preTax = r2(amounts.reduce((s, a) => s + a.beforeTax, 0));
  const withTax = r2(amounts.reduce((s, a) => s + a.withTax, 0));
  const discount = garageCaseQuoteDiscountAmount(draft.quote, preTax) ?? 0;
  const afterDiscount = r2(preTax - discount);
  // Số phải thu: nội bộ thanh toán trừ trước thuế, không nằm trong tổng này (như server lưu).
  const collectable = r2(afterDiscount - garageCaseInternalPaid(draft.quote));
  const total = preTax > 0 ? r2((withTax * collectable) / preTax) : withTax;

  const quoteValues = Object.fromEntries(
    GARAGE_CASE_QUOTE_FIELDS.map(({ key }) => {
      const value = draft.quote[key];
      return [key, typeof value === "string" ? text(value) : value];
    }),
  );
  const quoteDetail: GarageCaseQuoteDetail = {
    ...(record.quoteDetail ?? ({} as GarageCaseQuoteDetail)),
    ...quoteValues,
    // SĐT in lấy theo đầu phiếu đang nhập.
    customerPhone: null,
    isInsuranceVehicle: draft.quote.isInsuranceVehicle,
    internalPaymentApplied: draft.quote.internalPaymentApplied,
    discountAmount: discount,
    preTaxAmount: preTax,
    goodsTotalAmount: afterDiscount,
    // Để trống: bản in tự trừ khấu trừ và chế tài đang nhập.
    afterPenaltyAmount: null,
    totalPayableAmount: total,
  };

  const payers = draft.quote.isInsuranceVehicle
    ? computeGarageCaseEntrySummary(record, draft.quote, preTax, withTax)
    : { customerAfterTax: total, insurerAfterTax: 0 };

  return {
    ...record,
    ...headerValues,
    services,
    quoteDetail,
    customerReceivableAmount: payers.customerAfterTax,
    insurerReceivableAmount: payers.insurerAfterTax,
    vatAmount: r2(total - collectable),
    totalAmountWithTax: total,
  } as GarageCaseDetail;
}
