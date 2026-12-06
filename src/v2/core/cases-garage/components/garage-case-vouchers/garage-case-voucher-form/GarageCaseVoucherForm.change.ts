import {
  switchGarageVoucherContent,
  switchGarageVoucherPayer,
  switchGarageVoucherType,
  type GarageCaseVoucherContext,
  type GarageCaseVoucherDraft,
  type GarageVoucherPayer,
  type GarageVoucherType,
} from "../garageCaseVoucherDraft.helper";

/**
 * Nháp mới sau khi đổi một ô của form; `null` khi không đổi (đang khóa Thu/Chi).
 * Đổi loại, bên trả, nội dung đi qua các hàm `switch*` để kéo theo ô liên quan.
 */
export function applyGarageVoucherFieldChange(
  draft: GarageCaseVoucherDraft,
  name: keyof GarageCaseVoucherDraft,
  value: unknown,
  context: GarageCaseVoucherContext,
  lockType?: boolean,
): GarageCaseVoucherDraft | null {
  if (name === "voucherType")
    return lockType
      ? null
      : switchGarageVoucherType(draft, value as GarageVoucherType, context);
  if (name === "payerType")
    return switchGarageVoucherPayer(draft, value as GarageVoucherPayer);
  if (name === "paymentContent")
    return switchGarageVoucherContent(draft, value as string);
  return { ...draft, [name]: value };
}
