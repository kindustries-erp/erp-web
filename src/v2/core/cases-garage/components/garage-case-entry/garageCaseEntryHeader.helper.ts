import {
  isV2PhoneComplete,
  toV2PhoneLocal,
  toV2ZaloPhone,
} from "@/v2/shared/utils/v2Phone";
import type { GarageCaseDetail, GarageCaseHeaderPayload } from "../../cases";

/** Ô đầu phiếu; `quote` (báo giá) có nháp riêng ở `garageCaseEntryQuote.helper.ts`. */
export type GarageCaseHeaderKey = Exclude<
  keyof GarageCaseHeaderPayload,
  "quote"
>;

export enum GarageCaseHeaderFieldKind {
  TEXT = "text",
  LONG_TEXT = "longText",
  YEAR = "year",
  DATE_TIME = "dateTime",
  /** SĐT khách: nháp giữ 9 số sau `+84`, gửi API dạng `84…`. */
  PHONE = "phone",
  /** Không hiện ô nhập (id khách gắn theo SĐT). */
  HIDDEN = "hidden",
  /** Cố vấn dịch vụ: chọn nhân viên, gán cả tên và mã (`advisorCode`). */
  ADVISOR = "advisor",
}

export interface GarageCaseHeaderField {
  key: GarageCaseHeaderKey;
  kind: GarageCaseHeaderFieldKind;
  required?: boolean;
  /** Ô nhập nhanh luôn hiện ở đầu; còn lại nằm trong "Thông tin khác" (thu gọn). */
  primary?: boolean;
}

const field = (
  key: GarageCaseHeaderKey,
  kind = GarageCaseHeaderFieldKind.TEXT,
  required = false,
  primary = false,
): GarageCaseHeaderField => ({ key, kind, required, primary });

const { TEXT, LONG_TEXT, YEAR, DATE_TIME, PHONE, HIDDEN, ADVISOR } =
  GarageCaseHeaderFieldKind;

/**
 * Field đầu phiếu theo thứ tự hiển thị. Nhóm nhập nhanh trước (biển số, SĐT rồi tên khách để gõ SĐT chọn khách
 * đã có, xe, ngày báo giá, yêu cầu),
 * sau đó là thông tin khác (số khung, mã khách, người thanh toán, cố vấn, mốc ngày, chẩn đoán).
 */
export const GARAGE_CASE_HEADER_FIELDS: readonly GarageCaseHeaderField[] = [
  field("licensePlate", TEXT, true, true),
  field("customerPhone", PHONE, true, true),
  field("customerName", TEXT, true, true),
  field("vehicleBrandName", TEXT, false, true),
  field("vehicleModelName", TEXT, false, true),
  field("issuedAt", DATE_TIME, false, true),
  field("requestDescription", LONG_TEXT, false, true),
  field("customerId", HIDDEN),
  field("chassisNumber"),
  field("manufactureYear", YEAR),
  field("customerCode"),
  field("voucherCustomerName"),
  field("customerIdentityNumber"),
  field("payerName"),
  field("insurerTaxCode"),
  field("insurerAddress"),
  field("advisorName", ADVISOR),
  field("advisorCode", HIDDEN),
  field("receivedAt", DATE_TIME),
  field("startedAt", DATE_TIME),
  field("expectedCompletionAt", DATE_TIME),
  field("completedAt", DATE_TIME),
  field("deliveredAt", DATE_TIME),
  field("diagnosis", LONG_TEXT),
];

/** Đầu phiếu trống (tạo phiếu mới), có thể điền sẵn một số field. */
export function createEmptyGarageCaseHeaderDraft(
  prefill: Partial<Record<GarageCaseHeaderKey, unknown>> = {},
): GarageCaseHeaderDraft {
  return Object.fromEntries(
    GARAGE_CASE_HEADER_FIELDS.map(({ key, kind }) => {
      const value = prefill[key];
      if (value === null || value === undefined) return [key, ""];
      return [
        key,
        kind === PHONE ? toV2PhoneLocal(String(value)) : String(value),
      ];
    }),
  ) as GarageCaseHeaderDraft;
}

/** Cố vấn dịch vụ: mã nhân viên (có thể trống nếu tài khoản chưa gắn nhân viên) và tên. */
export interface GarageCaseAdvisor {
  code: string;
  name: string;
}

/** Gán cố vấn vào bản nháp; `null` là bỏ chọn (xóa cả tên và mã). */
export const applyGarageCaseAdvisor = (
  draft: GarageCaseHeaderDraft,
  advisor: GarageCaseAdvisor | null,
): GarageCaseHeaderDraft => ({
  ...draft,
  advisorCode: advisor?.code ?? "",
  advisorName: advisor?.name ?? "",
});

/** Cố vấn đang chọn trong bản nháp; chưa có tên thì `null`. */
export const getGarageCaseAdvisor = (
  draft: GarageCaseHeaderDraft,
): GarageCaseAdvisor | null =>
  draft.advisorName.trim()
    ? { code: draft.advisorCode, name: draft.advisorName }
    : null;

/** Phiếu mới: nguồn điền sẵn chưa có cố vấn thì lấy người đang đăng nhập. */
export function withGarageCaseDefaultAdvisor(
  prefill: Partial<Record<GarageCaseHeaderKey, unknown>>,
  advisor: GarageCaseAdvisor | null,
): Partial<Record<GarageCaseHeaderKey, unknown>> {
  if (!advisor || String(prefill.advisorName ?? "").trim()) return prefill;
  return { ...prefill, advisorCode: advisor.code, advisorName: advisor.name };
}

/** Body tạo phiếu: mọi field có giá trị (bỏ ô trống). */
export function buildGarageCaseCreateHeader(
  draft: GarageCaseHeaderDraft,
): GarageCaseHeaderPayload {
  const payload: Record<string, unknown> = {};
  for (const { key, kind } of GARAGE_CASE_HEADER_FIELDS) {
    const value = toPayloadValue(kind, draft[key]);
    if (value !== null) payload[key] = value;
  }
  return payload as GarageCaseHeaderPayload;
}

/** Chuỗi rỗng là trống. Ngày giữ ISO. */
export type GarageCaseHeaderDraft = Record<GarageCaseHeaderKey, string>;

/** Phiếu KGara: mã khách là định danh khách (tài khoản KGara + mã), không sửa. */
const SYNC_LOCKED_KEYS: ReadonlySet<GarageCaseHeaderKey> = new Set([
  "customerCode",
]);

export const isGarageCaseHeaderLocked = (
  record: Pick<GarageCaseDetail, "origin">,
  key: GarageCaseHeaderKey,
) => record.origin === "KGARA_SYNC" && SYNC_LOCKED_KEYS.has(key);

export const isGarageCaseHeaderOverridden = (
  record: Pick<GarageCaseDetail, "overriddenFields">,
  key: GarageCaseHeaderKey,
) =>
  // Bản ghi cũ trong cache có thể chưa có field này.
  (record.overriddenFields as string[] | undefined)?.includes(key) ?? false;

export function createGarageCaseHeaderDraft(
  record: GarageCaseDetail,
): GarageCaseHeaderDraft {
  return Object.fromEntries(
    GARAGE_CASE_HEADER_FIELDS.map(({ key, kind }) => [
      key,
      kind === PHONE
        ? toV2PhoneLocal(record[key] as string | null)
        : String(record[key] ?? ""),
    ]),
  ) as GarageCaseHeaderDraft;
}

const sameValue = (kind: GarageCaseHeaderFieldKind, a: string, b: string) => {
  if (kind !== DATE_TIME || !a || !b) return a.trim() === b.trim();
  return new Date(a).getTime() === new Date(b).getTime();
};

const toPayloadValue = (kind: GarageCaseHeaderFieldKind, value: string) => {
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (kind === PHONE) return toV2ZaloPhone(trimmed) ?? trimmed;
  return kind === YEAR ? Number(trimmed) : trimmed;
};

/** Chỉ field đã đổi và không bị khóa; không đổi gì thì `undefined`. */
export function buildGarageCaseHeaderPayload(
  record: GarageCaseDetail,
  draft: GarageCaseHeaderDraft,
): GarageCaseHeaderPayload | undefined {
  const baseline = createGarageCaseHeaderDraft(record);
  const payload: Record<string, unknown> = {};
  for (const { key, kind } of GARAGE_CASE_HEADER_FIELDS) {
    if (isGarageCaseHeaderLocked(record, key)) continue;
    if (sameValue(kind, baseline[key], draft[key])) continue;
    payload[key] = toPayloadValue(kind, draft[key]);
  }
  // Gắn khách thì luôn gửi kèm SĐT để API kiểm tra khớp.
  if ("customerId" in payload && !("customerPhone" in payload))
    payload.customerPhone = toPayloadValue(PHONE, draft.customerPhone);
  return Object.keys(payload).length
    ? (payload as GarageCaseHeaderPayload)
    : undefined;
}

/** Gõ SĐT khác: bỏ khách đang gắn (mã khách phiếu KGara giữ nguyên vì bị khóa). */
export function applyGarageCasePhone(
  record: Pick<GarageCaseDetail, "origin">,
  draft: GarageCaseHeaderDraft,
  phoneLocal: string,
): GarageCaseHeaderDraft {
  const next = { ...draft, customerPhone: phoneLocal, customerId: "" };
  if (!isGarageCaseHeaderLocked(record, "customerCode")) next.customerCode = "";
  return next;
}

/**
 * Chọn hoặc tra ra khách garage: gắn id, điền SĐT của khách, tên và (nếu không khóa) mã khách.
 * Điền SĐT ở đây vì ô SĐT gọi đổi SĐT rồi gắn khách liền nhau trên cùng một bản nháp: lần sau ghi đè lần trước.
 */
export function applyGarageCaseCustomer(
  record: Pick<GarageCaseDetail, "origin">,
  draft: GarageCaseHeaderDraft,
  customer: { id: string; code: string; name: string; phone?: string | null },
): GarageCaseHeaderDraft {
  const next = { ...draft, customerId: customer.id };
  if (customer.phone) next.customerPhone = toV2PhoneLocal(customer.phone);
  // Phiếu KGara giữ tên và mã khách của KGara (chỉ điền tên khi đang trống).
  if (record.origin !== "KGARA_SYNC" || !draft.customerName.trim())
    next.customerName = customer.name;
  if (!isGarageCaseHeaderLocked(record, "customerCode"))
    next.customerCode = customer.code;
  return next;
}

/** SĐT và tên khách bắt buộc với phiếu nhập ở ERP; phiếu KGara được bỏ trống. */
const NATIVE_ONLY_REQUIRED: ReadonlySet<GarageCaseHeaderKey> = new Set([
  "customerPhone",
  "customerName",
]);

export const isGarageCaseHeaderRequired = (
  record: Pick<GarageCaseDetail, "origin"> | undefined,
  field: GarageCaseHeaderField,
) =>
  Boolean(field.required) &&
  !(NATIVE_ONLY_REQUIRED.has(field.key) && record?.origin === "KGARA_SYNC");

/**
 * Khóa field sai: bắt buộc mà trống, SĐT chưa đủ 9 số, hoặc năm sản xuất ngoài 1900–2100.
 */
export function validateGarageCaseHeaderDraft(
  draft: GarageCaseHeaderDraft,
  record?: Pick<GarageCaseDetail, "origin">,
): GarageCaseHeaderKey[] {
  return GARAGE_CASE_HEADER_FIELDS.filter((field) => {
    const { key, kind } = field;
    const value = draft[key].trim();
    if (isGarageCaseHeaderRequired(record, field) && !value) return true;
    if (kind === PHONE) return Boolean(value) && !isV2PhoneComplete(value);
    if (kind !== YEAR || !value) return false;
    const year = Number(value);
    return !Number.isInteger(year) || year < 1900 || year > 2100;
  }).map(({ key }) => key);
}
