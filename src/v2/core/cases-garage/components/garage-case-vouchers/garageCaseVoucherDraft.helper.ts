import {
  GARAGE_VOUCHER_DEFAULT_METHOD,
  defaultGarageVoucherContent,
  garageVoucherContentsFor,
  isGarageVoucherPayerContent,
} from "./garageCaseVoucherCatalog";

export type GarageVoucherType = "RECEIPT" | "PAYMENT";
export type GarageVoucherPayer = "KH" | "BH";

/** Giới hạn khớp DTO `create-cashflow-voucher-garage.dto.ts` ở erp-api. */
export const GARAGE_VOUCHER_LIMITS = {
  maxAmount: 9_999_999_999_999,
  partnerName: 255,
  note: 2000,
} as const;

/** Thông tin phiếu dịch vụ dùng để điền sẵn form. */
export interface GarageCaseVoucherContext {
  caseCode: string;
  licensePlate?: string | null;
  customerName?: string | null;
  /** Còn phải thu; có số dương thì điền sẵn vào phiếu thu. */
  outstanding?: number | null;
}

export interface GarageCaseVoucherDraft {
  voucherType: GarageVoucherType;
  amount: number | null;
  /** `YYYY-MM-DD` */
  transDate: string;
  payerType: GarageVoucherPayer;
  /** Một giá trị của `GARAGE_VOUCHER_METHODS`. */
  paymentMethod: string;
  partnerName: string;
  /** Một mục của danh mục nội dung theo loại phiếu. */
  paymentContent: string;
  note: string;
  /** Chỉ dùng khi lập phiếu ngoài phiếu dịch vụ; trong phiếu DV API tự lấy biển số. */
  licensePlate?: string;
  /** Phiếu dự thu/dự chi: chưa phát sinh tiền, gửi `status: EXPECTED`; ngày là ngày dự kiến. */
  expected?: boolean;
}

export type GarageVoucherField =
  | "amount"
  | "transDate"
  | "partnerName"
  | "paymentContent"
  | "note";
export type GarageVoucherErrorCode =
  | "required"
  | "invalid"
  | "positive"
  | "tooLarge"
  | "restNote"
  | "tooLong";
export type GarageCaseVoucherErrors = Partial<
  Record<GarageVoucherField, GarageVoucherErrorCode>
>;

/** Payload tạo phiếu, chưa có `caseId` (module gắn vào). Bỏ trống thì API tự điền. */
export interface GarageCaseVoucherPayload {
  voucherType: GarageVoucherType;
  amount: number;
  transDate: string;
  paymentMethod: string;
  payerType?: GarageVoucherPayer;
  partnerName?: string;
  paymentContent?: string;
  note?: string;
  licensePlate?: string;
  /** Chỉ gửi khi là phiếu dự; bỏ trống thì API tự chọn (thu: đã thu, chi: chờ duyệt). */
  status?: "EXPECTED";
}

/** Ngày theo giờ máy người dùng, dạng `YYYY-MM-DD`. */
export function localDateKey(now: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

const prefillAmount = (
  type: GarageVoucherType,
  context: GarageCaseVoucherContext,
) =>
  type === "RECEIPT" && context.outstanding && context.outstanding > 0
    ? context.outstanding
    : null;

const prefillPartner = (
  type: GarageVoucherType,
  context: GarageCaseVoucherContext,
) => (type === "RECEIPT" ? (context.customerName ?? "").trim() : "");

export function createGarageVoucherDraft(
  context: GarageCaseVoucherContext,
  voucherType: GarageVoucherType = "RECEIPT",
  today: string = localDateKey(),
): GarageCaseVoucherDraft {
  return {
    voucherType,
    amount: prefillAmount(voucherType, context),
    transDate: today,
    payerType: "KH",
    paymentMethod: GARAGE_VOUCHER_DEFAULT_METHOD,
    partnerName: prefillPartner(voucherType, context),
    paymentContent: defaultGarageVoucherContent(voucherType, "KH"),
    note: "",
  };
}

/** Đổi bên trả: nội dung còn là mục chọn sẵn của bên cũ thì đổi theo bên mới. */
export function switchGarageVoucherPayer(
  draft: GarageCaseVoucherDraft,
  payerType: GarageVoucherPayer,
): GarageCaseVoucherDraft {
  const followsPayer =
    draft.voucherType === "RECEIPT" &&
    isGarageVoucherPayerContent(draft.paymentContent);
  return {
    ...draft,
    payerType,
    paymentContent: followsPayer
      ? defaultGarageVoucherContent(draft.voucherType, payerType)
      : draft.paymentContent,
  };
}

/**
 * Chọn nội dung: phiếu thu "3. BH thanh toán" đặt bên trả là Bảo hiểm, "1. KH thanh toán" là Khách hàng.
 * Chỉ đặt `payerType` trực tiếp (không qua `switchGarageVoucherPayer`) để không đổi lại nội dung.
 */
export function switchGarageVoucherContent(
  draft: GarageCaseVoucherDraft,
  paymentContent: string,
): GarageCaseVoucherDraft {
  const next = { ...draft, paymentContent };
  if (draft.voucherType !== "RECEIPT") return next;
  if (paymentContent === "3. BH thanh toán")
    return { ...next, payerType: "BH" };
  if (paymentContent === "1. KH thanh toán")
    return { ...next, payerType: "KH" };
  return next;
}

/** Đổi Thu/Chi: số tiền và đối tượng còn là giá trị điền sẵn thì điền lại theo loại mới. */
export function switchGarageVoucherType(
  draft: GarageCaseVoucherDraft,
  voucherType: GarageVoucherType,
  context: GarageCaseVoucherContext,
): GarageCaseVoucherDraft {
  if (voucherType === draft.voucherType) return draft;
  const old = draft.voucherType;
  return {
    ...draft,
    voucherType,
    amount:
      draft.amount === prefillAmount(old, context)
        ? prefillAmount(voucherType, context)
        : draft.amount,
    partnerName:
      draft.partnerName === prefillPartner(old, context)
        ? prefillPartner(voucherType, context)
        : draft.partnerName,
    // Nội dung thuộc danh mục theo loại: chọn lại theo loại mới.
    paymentContent: defaultGarageVoucherContent(voucherType, draft.payerType),
  };
}

export function validateGarageVoucherDraft(
  draft: GarageCaseVoucherDraft,
  /** Nội dung cũ của phiếu đang sửa (có thể ngoài danh mục, ví dụ dữ liệu V1) vẫn hợp lệ. */
  keepContent?: string,
): GarageCaseVoucherErrors {
  const errors: GarageCaseVoucherErrors = {};
  if (draft.amount === null) errors.amount = "required";
  else if (!(draft.amount > 0)) errors.amount = "positive";
  else if (draft.amount > GARAGE_VOUCHER_LIMITS.maxAmount)
    errors.amount = "tooLarge";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(draft.transDate))
    errors.transDate = "required";
  if (!draft.paymentContent) errors.paymentContent = "required";
  else if (
    draft.paymentContent !== keepContent &&
    !garageVoucherContentsFor(draft.voucherType).includes(draft.paymentContent)
  )
    errors.paymentContent = "invalid";
  for (const field of ["partnerName", "note"] as const) {
    if (draft[field].trim().length > GARAGE_VOUCHER_LIMITS[field])
      errors[field] = "tooLong";
  }
  return errors;
}

export const hasGarageVoucherErrors = (errors: GarageCaseVoucherErrors) =>
  Object.keys(errors).length > 0;

/** Form hợp lệ sang payload; bỏ chuỗi rỗng, phiếu chi không gửi bên trả. Gọi sau khi đã kiểm lỗi. */
export function toGarageVoucherPayload(
  draft: GarageCaseVoucherDraft,
): GarageCaseVoucherPayload {
  const text = (value: string) => value.trim() || undefined;
  const payload: GarageCaseVoucherPayload = {
    voucherType: draft.voucherType,
    amount: Math.round((draft.amount ?? 0) * 100) / 100,
    transDate: draft.transDate,
    paymentMethod: draft.paymentMethod,
    payerType: draft.voucherType === "RECEIPT" ? draft.payerType : undefined,
    partnerName: text(draft.partnerName),
    paymentContent: text(draft.paymentContent),
    note: text(draft.note),
    licensePlate: text(draft.licensePlate ?? ""),
    status: draft.expected ? "EXPECTED" : undefined,
  };
  return Object.fromEntries(
    Object.entries(payload).filter(([, value]) => value !== undefined),
  ) as GarageCaseVoucherPayload;
}
