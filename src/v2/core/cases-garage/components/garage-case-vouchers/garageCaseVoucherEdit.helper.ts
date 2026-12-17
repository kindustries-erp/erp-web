import {
  GARAGE_VOUCHER_DEFAULT_METHOD,
  GARAGE_VOUCHER_METHODS,
} from "./garageCaseVoucherCatalog";
import {
  toGarageVoucherPayload,
  type GarageCaseVoucherDraft,
  type GarageCaseVoucherPayload,
  type GarageVoucherType,
} from "./garageCaseVoucherDraft.helper";

/** Phần phiếu đã lưu cần để mở form sửa. */
export interface GarageVoucherEditSource {
  voucherType: GarageVoucherType;
  amount: number;
  transDate: string;
  payerType?: string | null;
  paymentMethod?: string | null;
  partnerName?: string | null;
  paymentContent?: string | null;
  note?: string | null;
  licensePlate?: string | null;
}

/** Phiếu đã lưu → form sửa. Hình thức lạ (dữ liệu V1) quay về mặc định. */
export function garageVoucherDraftFromRecord(
  record: GarageVoucherEditSource,
): GarageCaseVoucherDraft {
  const method = record.paymentMethod ?? "";
  return {
    voucherType: record.voucherType,
    amount: record.amount,
    transDate: record.transDate.slice(0, 10),
    payerType: record.payerType === "BH" ? "BH" : "KH",
    paymentMethod: (GARAGE_VOUCHER_METHODS as readonly string[]).includes(
      method,
    )
      ? method
      : GARAGE_VOUCHER_DEFAULT_METHOD,
    partnerName: record.partnerName ?? "",
    paymentContent: record.paymentContent ?? "",
    note: record.note ?? "",
    licensePlate: record.licensePlate ?? "",
  };
}

/** Body sửa: không gửi loại phiếu (API không cho đổi loại). */
export function toGarageVoucherUpdatePayload(
  draft: GarageCaseVoucherDraft,
): Omit<GarageCaseVoucherPayload, "voucherType"> {
  const payload: Partial<GarageCaseVoucherPayload> =
    toGarageVoucherPayload(draft);
  delete payload.voucherType;
  return payload as Omit<GarageCaseVoucherPayload, "voucherType">;
}
