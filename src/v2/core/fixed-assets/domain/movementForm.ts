import type {
  FixedAssetDetail,
  MovementPayload,
  MovementType,
} from "./fixedAssets.types";

export interface MovementForm {
  movementDate: string | null;
  reason: string;
  toBranchId: string | null;
  holderName: string;
  location: string;
  /** Phần tăng (dương) hoặc giảm (âm) giá gốc */
  delta: number | null;
  months: number | null;
  offsetAccountId: string | null;
}

type AssetBase = Pick<
  FixedAssetDetail,
  | "branchId"
  | "holderName"
  | "location"
  | "months"
  | "originalCost"
  | "accumulated"
  | "chargedMonths"
>;

export const toMovementForm = (
  asset: AssetBase,
  today: string,
): MovementForm => ({
  movementDate: today,
  reason: "",
  toBranchId: asset.branchId,
  holderName: asset.holderName ?? "",
  location: asset.location ?? "",
  delta: null,
  months: asset.months,
  offsetAccountId: null,
});

/** Mã lỗi đầu tiên của phiếu; `null` là gửi được. */
export const movementError = (
  type: MovementType,
  form: MovementForm,
  asset: AssetBase,
): string | null => {
  if (!form.movementDate) return "required";
  if (!form.reason.trim()) return "reason";
  if (type === "TRANSFER") {
    const same =
      (form.toBranchId ?? asset.branchId) === asset.branchId &&
      form.holderName.trim() === (asset.holderName ?? "") &&
      form.location.trim() === (asset.location ?? "");
    return same ? "transferSame" : null;
  }
  if (type === "ADJUST") {
    const delta = form.delta ?? 0;
    if (!delta && form.months === asset.months) return "adjustEmpty";
    const cost = asset.originalCost + delta;
    if (cost <= 0 || cost < asset.accumulated) return "adjustTooLow";
    if (form.months !== null && form.months <= asset.chargedMonths)
      return "adjustMonths";
  }
  return null;
};

export const toMovementPayload = (
  type: MovementType,
  form: MovementForm,
): MovementPayload => {
  const base = {
    movementType: type,
    movementDate: form.movementDate!,
    reason: form.reason.trim(),
  };
  if (type === "TRANSFER")
    return {
      ...base,
      toBranchId: form.toBranchId ?? undefined,
      holderName: form.holderName.trim() || null,
      location: form.location.trim() || null,
    };
  if (type === "ADJUST")
    return {
      ...base,
      delta: form.delta ?? 0,
      ...(form.months !== null && { months: form.months }),
      offsetAccountId: form.offsetAccountId,
    };
  return base;
};
