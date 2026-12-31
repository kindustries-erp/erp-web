import { formatFullCurrency } from "@/v2/shared/utils/formatFullCurrency";
import type { GarageCaseDetail, GarageCaseQuotePayload } from "../../cases";
import { resolveGarageCaseWantsInvoice } from "./garageCaseEntryInvoice.helper";
import { garageCaseInternalPaid } from "./garageCaseInternalPayment.helper";

export type GarageCaseQuoteKey = keyof GarageCaseQuotePayload;
/** Field bật/tắt, có điều khiển riêng ngoài lưới ô nhập. */
export type GarageCaseQuoteFlagKey =
  | "isInsuranceVehicle"
  | "wantsInvoice"
  | "insuranceSplitWithTax";

export enum GarageCaseQuoteFieldKind {
  TEXT = "text",
  /** Số nguyên (km). */
  INTEGER = "integer",
  MONEY = "money",
  PERCENT = "percent",
}

export interface GarageCaseQuoteField {
  key: Exclude<GarageCaseQuoteKey, GarageCaseQuoteFlagKey>;
  kind: GarageCaseQuoteFieldKind;
  /** Chỉ hiện và chỉ gửi khi là xe bảo hiểm. */
  insuranceOnly?: boolean;
  /** Luôn hiện; còn lại nằm trong nhóm thu gọn "Thông tin khác". */
  primary?: boolean;
  /** Có ô % đứng trước (chỉ ở FE, không lưu): gõ % thì tính ra tiền theo `garageCaseQuoteRateBase`. */
  withRate?: boolean;
}

const { TEXT, INTEGER, MONEY, PERCENT } = GarageCaseQuoteFieldKind;
const field = (
  key: GarageCaseQuoteField["key"],
  kind: GarageCaseQuoteFieldKind,
  flags: Pick<
    GarageCaseQuoteField,
    "insuranceOnly" | "primary" | "withRate"
  > = {},
): GarageCaseQuoteField => ({ key, kind, ...flags });
const INSURANCE = { insuranceOnly: true, primary: true };
const PRIMARY = { primary: true };
const WITH_RATE = { withRate: true };

/**
 * Field báo giá theo thứ tự hiển thị. Hoa hồng (kể cả hoa hồng GĐV), người môi giới và giám định viên áp dụng cho
 * mọi xe; chỉ bên bảo hiểm, BH trả, miễn thường và chế tài là riêng của xe bảo hiểm.
 */
export const GARAGE_CASE_QUOTE_FIELDS: readonly GarageCaseQuoteField[] = [
  field("insurerName", TEXT, INSURANCE),
  field("insurerReceivableAmount", MONEY, INSURANCE),
  field("deductibleAmount", MONEY, INSURANCE),
  field("penaltyAmount", MONEY, INSURANCE),
  field("discountRate", PERCENT, PRIMARY),
  field("discountAmount", MONEY, PRIMARY),
  field("generalCommissionAmount", MONEY, { ...PRIMARY, ...WITH_RATE }),
  field("brokerCommissionAmount", MONEY, { ...PRIMARY, ...WITH_RATE }),
  field("insurerCommissionAmount", MONEY, { ...PRIMARY, ...WITH_RATE }),
  field("brokerName", TEXT, PRIMARY),
  field("assessorName", TEXT, PRIMARY),
  field("externalPartsCost", MONEY, PRIMARY),
  field("customerAddress", TEXT),
  field("taxCode", TEXT),
  field("driverName", TEXT),
  field("engineNumber", TEXT),
  field("odometerKm", INTEGER),
  field("previousOdometerKm", INTEGER),
  field("outsourceLaborCost", MONEY),
];

/** Chữ hiển thị một field báo giá ở chế độ xem; trống là "—". */
export function garageCaseQuoteViewText(
  field: GarageCaseQuoteField,
  value: string | number | null,
) {
  if (value === null || value === "") return "—";
  if (typeof value === "string") return value;
  if (field.kind === MONEY) return formatFullCurrency(value);
  if (field.kind === PERCENT) return `${value.toLocaleString("vi-VN")}%`;
  return field.kind === INTEGER ? `${value.toLocaleString("vi-VN")} km` : "—";
}

/** Nháp báo giá: chữ rỗng và số `null` là trống. */
export type GarageCaseQuoteDraft = {
  isInsuranceVehicle: boolean;
  /** Muốn xuất hóa đơn; lưu qua `buildGarageCaseInvoicePatch`. */
  wantsInvoice: boolean;
  /** Tính thuế phần chia BH/khách; `null` là chưa chọn (theo `wantsInvoice`). */
  insuranceSplitWithTax: boolean | null;
  /** Nội bộ thanh toán có trừ vào phần khách trả; phiếu cũ chưa lưu lại thì không. */
  internalPaymentApplied: boolean;
} & {
  [K in GarageCaseQuoteField["key"]]: string | number | null;
};

const isText = (f: GarageCaseQuoteField) => f.kind === TEXT;

/** Nháp trống (tạo phiếu mới). */
export function createEmptyGarageCaseQuoteDraft(): GarageCaseQuoteDraft {
  const draft: Record<string, unknown> = {
    isInsuranceVehicle: false,
    wantsInvoice: false,
    insuranceSplitWithTax: null,
    internalPaymentApplied: true,
  };
  for (const f of GARAGE_CASE_QUOTE_FIELDS)
    draft[f.key] = isText(f) ? "" : null;
  return draft as GarageCaseQuoteDraft;
}

/**
 * Nháp từ phiếu đang lưu. BH trả đọc cột `insurerReceivableAmount`; có tỷ lệ chiết khấu thì để trống
 * số tiền (server tự tính lại từ tỷ lệ).
 */
export function createGarageCaseQuoteDraft(
  record: GarageCaseDetail,
): GarageCaseQuoteDraft {
  const draft = createEmptyGarageCaseQuoteDraft();
  draft.wantsInvoice = resolveGarageCaseWantsInvoice(record);
  const quote = record.quoteDetail;
  if (!quote) return draft;
  draft.internalPaymentApplied = Boolean(quote.internalPaymentApplied);
  const values = draft as Record<string, unknown>;
  for (const f of GARAGE_CASE_QUOTE_FIELDS) {
    const value = (quote as unknown as Record<string, unknown>)[f.key];
    if (value !== null && value !== undefined) values[f.key] = value;
  }
  draft.isInsuranceVehicle = quote.isInsuranceVehicle;
  draft.insuranceSplitWithTax = quote.insuranceSplitWithTax ?? null;
  draft.insurerReceivableAmount = quote.isInsuranceVehicle
    ? (record.insurerReceivableAmount ?? null)
    : null;
  if (quote.discountRate) draft.discountAmount = null;
  return draft;
}

/** Đổi một ô; chiết khấu % và số tiền loại trừ nhau. */
export function applyGarageCaseQuoteChange(
  draft: GarageCaseQuoteDraft,
  key: GarageCaseQuoteKey,
  value: string | number | boolean | null,
): GarageCaseQuoteDraft {
  if (key === "wantsInvoice" && value === false && draft.isInsuranceVehicle) {
    return draft;
  }
  const next = { ...draft, [key]: value } as GarageCaseQuoteDraft;
  if (key === "isInsuranceVehicle" && value === true) next.wantsInvoice = true;
  if (key === "generalCommissionAmount") next.internalPaymentApplied = true;
  if (key === "discountRate" && value !== null) next.discountAmount = null;
  if (key === "discountAmount" && value !== null) next.discountRate = null;
  return next;
}

/**
 * Tiền chiết khấu cả phiếu hiển thị: có tỷ lệ thì suy ra từ thành tiền trước thuế (cùng công thức server),
 * không thì là số tiền nhập tay.
 */
export function garageCaseQuoteDiscountAmount(
  draft: Pick<GarageCaseQuoteDraft, "discountRate" | "discountAmount">,
  preTaxAmount: number,
): number | null {
  const rate = typeof draft.discountRate === "number" ? draft.discountRate : 0;
  if (rate > 0) return garageCaseQuoteRateAmount(preTaxAmount, rate);
  return typeof draft.discountAmount === "number" ? draft.discountAmount : null;
}

const money = (value: string | number | null) =>
  typeof value === "number" ? value : 0;

/** Tiền theo tỷ lệ, làm tròn 2 chữ số như server. */
export const garageCaseQuoteRateAmount = (base: number, rate: number) =>
  Math.round(base * rate) / 100;

/**
 * Số gốc để tính hoa hồng theo % như KGara: thành tiền trước thuế sau chiết khấu cả phiếu; xe bảo hiểm thì
 * trừ tiếp K.Trừ BH và CP chế tài (số "Sau chế tài"). Không âm.
 */
export function garageCaseQuoteRateBase(
  draft: GarageCaseQuoteDraft,
  preTaxAmount: number,
): number {
  const afterDiscount =
    preTaxAmount - (garageCaseQuoteDiscountAmount(draft, preTaxAmount) ?? 0);
  const insurance = draft.isInsuranceVehicle
    ? money(draft.deductibleAmount) + money(draft.penaltyAmount)
    : 0;
  return Math.max(Math.round((afterDiscount - insurance) * 100) / 100, 0);
}

/** Tắt "Xe bảo hiểm" thì các ô chỉ dành cho xe bảo hiểm coi như trống (server từ chối nếu còn số). */
function normalize(draft: GarageCaseQuoteDraft): GarageCaseQuoteDraft {
  if (draft.isInsuranceVehicle) return draft;
  const next = { ...draft } as Record<string, unknown>;
  for (const f of GARAGE_CASE_QUOTE_FIELDS)
    if (f.insuranceOnly) next[f.key] = isText(f) ? "" : null;
  return next as GarageCaseQuoteDraft;
}

const toPayloadValue = (value: string | number | null) => {
  if (typeof value === "string") return value.trim() || null;
  return value;
};

/**
 * Body `quote`: chỉ field đổi so với phiếu gốc (tạo mới: so với nháp trống). Áp dụng cả phiếu KGara
 * (server merge vào `quoteDetail` và đánh dấu `overrides.quoteDetail`). Không đổi gì thì `undefined`.
 */
export function buildGarageCaseQuotePayload(
  record: GarageCaseDetail | undefined,
  draft: GarageCaseQuoteDraft,
): GarageCaseQuotePayload | undefined {
  const baseline = normalize(
    record
      ? createGarageCaseQuoteDraft(record)
      : createEmptyGarageCaseQuoteDraft(),
  );
  const current = normalize(draft);
  const payload: Record<string, unknown> = {};
  if (current.isInsuranceVehicle !== baseline.isInsuranceVehicle)
    payload.isInsuranceVehicle = current.isInsuranceVehicle;
  if (current.insuranceSplitWithTax !== baseline.insuranceSplitWithTax)
    payload.insuranceSplitWithTax = current.insuranceSplitWithTax;
  for (const { key } of GARAGE_CASE_QUOTE_FIELDS) {
    const value = toPayloadValue(current[key]);
    if (value !== toPayloadValue(baseline[key])) payload[key] = value;
  }
  // Phiếu cũ: gửi lại số đang có (dù không đổi) để server trừ vào phần khách trả.
  if (garageCaseInternalPaid(current) !== garageCaseInternalPaid(baseline))
    payload.generalCommissionAmount = current.generalCommissionAmount;
  return Object.keys(payload).length
    ? (payload as GarageCaseQuotePayload)
    : undefined;
}

/** Xe bảo hiểm bắt buộc có tên bên bảo hiểm. */
export const isGarageCaseInsurerNameMissing = (
  draft: Pick<GarageCaseQuoteDraft, "isInsuranceVehicle" | "insurerName">,
) =>
  draft.isInsuranceVehicle &&
  !(typeof draft.insurerName === "string" && draft.insurerName.trim());

/**
 * Khóa ô sai: chiết khấu % ngoài 0–100, số âm, km không nguyên, xe bảo hiểm thiếu Bên bảo hiểm.
 * Ô bị ẩn (không phải xe BH) bỏ qua.
 */
export function validateGarageCaseQuoteDraft(
  draft: GarageCaseQuoteDraft,
): GarageCaseQuoteKey[] {
  const current = normalize(draft);
  return GARAGE_CASE_QUOTE_FIELDS.filter(({ key, kind }) => {
    if (key === "insurerName") return isGarageCaseInsurerNameMissing(current);
    const value = current[key];
    if (typeof value !== "number") return false;
    if (value < 0) return true;
    if (kind === PERCENT) return value > 100;
    return kind === INTEGER && !Number.isInteger(value);
  }).map(({ key }) => key);
}
