import type {
  GarageCaseDetail,
  GarageCaseLine,
  GarageCaseQuoteDetail,
} from "../../cases";
import type { GarageCaseEntryDraft } from "./garageCaseEntryDraft.helper";
import {
  buildGarageCaseCreateHeader,
  GARAGE_CASE_HEADER_FIELDS,
} from "./garageCaseEntryHeader.helper";
import {
  activeGarageCaseLines,
  computeGarageEntryLineAmount,
  isBlankGarageCaseLine,
  type GarageCaseEntryLineDraft,
} from "./garageCaseEntryLines.helper";
import {
  GARAGE_CASE_QUOTE_FIELDS,
  garageCaseQuoteDiscountAmount,
} from "./garageCaseEntryQuote.helper";

const r2 = (value: number) => Math.round(value * 100) / 100;
const text = (value: string) => value.trim() || null;

function toPreviewLine(
  draft: GarageCaseEntryLineDraft,
  index: number,
  original: GarageCaseLine | undefined,
): GarageCaseLine {
  const { beforeTax, withTax } = computeGarageEntryLineAmount(draft, original);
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
    totalCost: original?.totalCost ?? null,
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
  const total = preTax > 0 ? r2((withTax * afterDiscount) / preTax) : withTax;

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
    discountAmount: discount,
    preTaxAmount: preTax,
    totalPayableAmount: total,
  };

  return {
    ...record,
    ...headerValues,
    services,
    quoteDetail,
    vatAmount: r2(total - afterDiscount),
    totalAmountWithTax: total,
  } as GarageCaseDetail;
}
