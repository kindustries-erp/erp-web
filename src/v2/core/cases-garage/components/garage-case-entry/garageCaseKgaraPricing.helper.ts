import type { GarageCaseDetail } from "../../cases";
import { resolveGarageCaseWantsInvoice } from "./garageCaseEntryInvoice.helper";
import { sumGarageEntryLinesTotals } from "./garageCaseEntryLines.helper";
import {
  createGarageCaseQuoteDraft,
  type GarageCaseQuoteDraft,
} from "./garageCaseEntryQuote.helper";
import {
  garageCaseInternalPaid,
  savedGarageCaseInternalPaid,
} from "./garageCaseInternalPayment.helper";

const r2 = (value: number) => Math.round((value + Number.EPSILON) * 100) / 100;
const num = (value: unknown) => Number(value ?? 0) || 0;

/** Ô báo giá làm đổi tổng, thuế hoặc phần chia BH/khách (khớp `isQuoteMoneyChange` của erp-api). */
const MONEY_KEYS = [
  "insurerReceivableAmount",
  "deductibleAmount",
  "penaltyAmount",
  "discountRate",
  "discountAmount",
] as const;

/**
 * Phiếu KGara chưa đổi gì về tiền so với bản đang lưu: hiện đúng số đã lưu. Đổi dòng, chiết khấu, bảo hiểm... thì
 * server tính lại khi lưu, nên màn hình cũng phải tính lại chứ không trộn số cũ với số mới.
 */
export function usesSavedKgaraAmounts(
  record: GarageCaseDetail,
  values: GarageCaseQuoteDraft,
  preTaxAmount: number,
  linesWithTax: number,
): boolean {
  if (record.origin !== "KGARA_SYNC") return false;
  const saved = createGarageCaseQuoteDraft(record);
  if (
    values.isInsuranceVehicle !== saved.isInsuranceVehicle ||
    values.wantsInvoice !== saved.wantsInvoice ||
    values.insuranceSplitWithTax !== saved.insuranceSplitWithTax ||
    garageCaseInternalPaid(values) !== savedGarageCaseInternalPaid(record) ||
    MONEY_KEYS.some((key) => num(values[key]) !== num(saved[key]))
  )
    return false;
  const lines = sumGarageEntryLinesTotals(record.services);
  return (
    Math.abs(lines.beforeTax - preTaxAmount) < 1 &&
    Math.abs(lines.withTax - linesWithTax) < 1
  );
}

/** Số KGara gốc của phiếu: field đã sửa đè thì lấy ở `sourceValues`. */
const sourceAmount = (
  record: GarageCaseDetail,
  key:
    | "totalAmountWithTax"
    | "vatAmount"
    | "customerReceivableAmount"
    | "insurerReceivableAmount",
) => {
  const source = record.sourceValues ?? {};
  return key in source ? source[key] : record[key];
};

/** Phiếu còn tính thuế: theo lựa chọn "Xuất hóa đơn", chưa chọn thì theo phiếu KGara có thuế hay không. */
function carriesVat(
  record: GarageCaseDetail,
  values: GarageCaseQuoteDraft,
): boolean {
  if (values.wantsInvoice !== resolveGarageCaseWantsInvoice(record))
    return values.wantsInvoice;
  return (
    record.quoteDetail?.wantsInvoice ??
    (values.wantsInvoice || Boolean(record.quoteDetail?.hasVatInvoice))
  );
}

/**
 * Tổng sau thuế của các dòng. KGara thường để mọi dòng 0% và ghi thuế ở đầu phiếu: khi đó lấy thuế suất đầu
 * phiếu (khớp `withHeaderVat` của erp-api). Phiếu ERP giữ nguyên số của dòng.
 */
export function resolveGarageCaseLinesWithTax(
  record: GarageCaseDetail,
  values: GarageCaseQuoteDraft,
  preTaxAmount: number,
  linesWithTax: number,
): number {
  if (record.origin !== "KGARA_SYNC") return linesWithTax;
  const vat = num(sourceAmount(record, "vatAmount"));
  const beforeVat = num(sourceAmount(record, "totalAmountWithTax")) - vat;
  const taxed = Math.abs(linesWithTax - preTaxAmount) > 0.005;
  if (taxed || vat <= 0 || beforeVat <= 0 || !carriesVat(record, values))
    return linesWithTax;
  const rate = Math.round((vat / beforeVat) * 10000) / 10000;
  return r2(preTaxAmount * (1 + rate));
}

/**
 * Phần tổng KGara không chia cho bên nào (thường là hoa hồng chung đã trừ khỏi phần khách trả): giữ khoản trừ, khớp
 * `unassignedBySource` của erp-api. Phiếu theo cách Nội bộ thanh toán đã trừ chính khoản đó thì không trừ lần hai.
 */
export function garageCaseUnassignedAmount(
  record: GarageCaseDetail,
  values?: Pick<GarageCaseQuoteDraft, "internalPaymentApplied">,
): number {
  if (record.origin !== "KGARA_SYNC") return 0;
  const customer = sourceAmount(record, "customerReceivableAmount");
  if (customer === null || customer === undefined) return 0;
  const gap =
    num(sourceAmount(record, "totalAmountWithTax")) -
    num(customer) -
    num(sourceAmount(record, "insurerReceivableAmount"));
  if (gap <= 1) return 0;
  const sourceQuote = (record.sourceValues?.quoteDetail ??
    record.quoteDetail) as GarageCaseDetail["quoteDetail"];
  const applied = values
    ? values.internalPaymentApplied
    : record.quoteDetail?.internalPaymentApplied;
  const isGeneral =
    Math.abs(gap - num(sourceQuote?.generalCommissionAmount)) <= 1;
  return applied && isGeneral ? 0 : gap;
}

/** Số phải thu của xe không bảo hiểm: chiết khấu cả phiếu và nội bộ thanh toán chia đều theo tỷ lệ dòng. */
export function computeGarageCaseUninsuredTotal(
  record: GarageCaseDetail,
  values: GarageCaseQuoteDraft,
  preTaxAmount: number,
  linesWithTax: number,
  afterDiscount: number,
): number {
  const noLines = preTaxAmount === 0 && linesWithTax === 0;
  if (
    noLines ||
    usesSavedKgaraAmounts(record, values, preTaxAmount, linesWithTax)
  ) {
    const saved = record.totalAmountWithTax;
    if (noLines || saved !== null) return saved ?? 0;
  }
  const withTax = resolveGarageCaseLinesWithTax(
    record,
    values,
    preTaxAmount,
    linesWithTax,
  );
  const collectable = afterDiscount - garageCaseInternalPaid(values);
  return preTaxAmount > 0
    ? Math.max(r2((withTax * collectable) / preTaxAmount), 0)
    : withTax;
}

/**
 * Phiếu KGara sửa báo giá trên V2 trước khi server biết tính lại: tổng đang lưu không khớp phần BH trả + khách trả.
 * Phiếu chưa sửa trên V2 thì không xét, số KGara giữ nguyên.
 */
export function hasStaleKgaraSplit(record: GarageCaseDetail): boolean {
  if (record.origin !== "KGARA_SYNC") return false;
  const source = record.sourceValues ?? {};
  if (!("totalAmountWithTax" in source) && !("quoteDetail" in source))
    return false;
  const { totalAmountWithTax: total, customerReceivableAmount: customer } =
    record;
  if (total == null || customer == null) return false;
  const split =
    num(customer) +
    num(record.insurerReceivableAmount) +
    garageCaseUnassignedAmount(record);
  return Math.abs(num(total) - split) > 1;
}

/**
 * Người dùng vừa chạm vào tiền của phiếu còn số cũ lệch: ghi rõ lựa chọn tính thuế phần chia (mặc định vốn là có).
 * Nhờ vậy tắt rồi bật lại bảo hiểm, giá trị về như bản đang lưu, form vẫn tính lại và lần lưu vẫn gửi `quote`
 * để server tính lại. Chỉ sửa tên, ghi chú... thì không đụng tới tiền.
 */
export function refreshStaleKgaraQuote(
  record: GarageCaseDetail | null | undefined,
  previous: GarageCaseQuoteDraft,
  next: GarageCaseQuoteDraft,
): GarageCaseQuoteDraft {
  if (!record || next.insuranceSplitWithTax !== null) return next;
  const touched =
    next.isInsuranceVehicle !== previous.isInsuranceVehicle ||
    next.wantsInvoice !== previous.wantsInvoice ||
    garageCaseInternalPaid(next) !== garageCaseInternalPaid(previous) ||
    MONEY_KEYS.some((key) => num(next[key]) !== num(previous[key]));
  return touched && hasStaleKgaraSplit(record)
    ? { ...next, insuranceSplitWithTax: true }
    : next;
}
