import type { GarageCaseDetail, GarageCaseHeaderPayload } from "../../cases";

export type GarageCaseHeaderKey = keyof GarageCaseHeaderPayload;

export enum GarageCaseHeaderFieldKind {
  TEXT = "text",
  LONG_TEXT = "longText",
  YEAR = "year",
  DATE_TIME = "dateTime",
}

export interface GarageCaseHeaderField {
  key: GarageCaseHeaderKey;
  kind: GarageCaseHeaderFieldKind;
  required?: boolean;
}

const field = (
  key: GarageCaseHeaderKey,
  kind = GarageCaseHeaderFieldKind.TEXT,
  required = false,
): GarageCaseHeaderField => ({ key, kind, required });

const { LONG_TEXT, YEAR, DATE_TIME } = GarageCaseHeaderFieldKind;

/** Field đầu phiếu theo thứ tự hiển thị: xe, khách, cố vấn, mốc ngày, nội dung. */
export const GARAGE_CASE_HEADER_FIELDS: readonly GarageCaseHeaderField[] = [
  field("licensePlate", undefined, true),
  field("chassisNumber"),
  field("vehicleBrandName"),
  field("vehicleModelName"),
  field("manufactureYear", YEAR),
  field("customerCode"),
  field("customerName"),
  field("voucherCustomerName"),
  field("payerName"),
  field("advisorName"),
  field("issuedAt", DATE_TIME),
  field("receivedAt", DATE_TIME),
  field("startedAt", DATE_TIME),
  field("expectedCompletionAt", DATE_TIME),
  field("completedAt", DATE_TIME),
  field("deliveredAt", DATE_TIME),
  field("requestDescription", LONG_TEXT),
  field("diagnosis", LONG_TEXT),
];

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
    GARAGE_CASE_HEADER_FIELDS.map(({ key }) => [
      key,
      String(record[key] ?? ""),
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
  return Object.keys(payload).length
    ? (payload as GarageCaseHeaderPayload)
    : undefined;
}

/** Khóa field sai: bắt buộc mà trống, hoặc năm sản xuất ngoài 1900–2100. */
export function validateGarageCaseHeaderDraft(
  draft: GarageCaseHeaderDraft,
): GarageCaseHeaderKey[] {
  return GARAGE_CASE_HEADER_FIELDS.filter(({ key, kind, required }) => {
    const value = draft[key].trim();
    if (required && !value) return true;
    if (kind !== YEAR || !value) return false;
    const year = Number(value);
    return !Number.isInteger(year) || year < 1900 || year > 2100;
  }).map(({ key }) => key);
}
