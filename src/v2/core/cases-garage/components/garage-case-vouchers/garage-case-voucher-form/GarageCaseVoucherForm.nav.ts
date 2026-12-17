import type { GarageCaseVoucherErrors } from "../garageCaseVoucherDraft.helper";

/** Khóa nhóm của form phiếu (trùng `sectionKey` của DrawerSection), theo thứ tự hiển thị. */
export enum GarageVoucherNavKey {
  INFO = "info",
  PARTNER = "partner",
  TRANSFER = "transfer",
  ATTACHMENTS = "attachments",
  NOTE = "note",
}

const ORDER = Object.values(GarageVoucherNavKey);

/**
 * Chỗ đặt Bên trả + Đối tượng: `partner` (mặc định, nhóm "Đối tượng và xe") hoặc `transfer`
 * (đầu nhóm chuyển khoản; nhóm trên chỉ còn xe và phiếu DV).
 */
export type GarageVoucherPartnerPlacement = "partner" | "transfer";

/** Khóa nhãn nhóm (`form.section.*` / `form.sectionShort.*`) theo chỗ đặt đối tượng. */
export function garageVoucherSectionLabelKey(
  key: GarageVoucherNavKey,
  placement: GarageVoucherPartnerPlacement = "partner",
): string {
  if (placement !== "transfer") return key;
  if (key === GarageVoucherNavKey.PARTNER) return "vehicle";
  if (key === GarageVoucherNavKey.TRANSFER) return "partnerTransfer";
  return key;
}

/** Ô có lỗi nằm ở nhóm nào (ô không khai báo thuộc Thông tin phiếu). */
const ERROR_SECTION: Partial<
  Record<keyof GarageCaseVoucherErrors, GarageVoucherNavKey>
> = {
  partnerName: GarageVoucherNavKey.PARTNER,
  note: GarageVoucherNavKey.NOTE,
};

/** Các nhóm đang hiện theo slot module truyền vào, để dựng thanh mục lục. */
export function garageVoucherNavKeys(slots: {
  transfer?: boolean;
  attachments?: boolean;
}): GarageVoucherNavKey[] {
  return ORDER.filter(
    (key) =>
      (key !== GarageVoucherNavKey.TRANSFER || !!slots.transfer) &&
      (key !== GarageVoucherNavKey.ATTACHMENTS || !!slots.attachments),
  );
}

/** Các nhóm có ô lỗi, theo thứ tự hiển thị (nhóm đầu tiên là nơi cuộn tới khi lưu lỗi). */
export function garageVoucherErrorSections(
  errors: GarageCaseVoucherErrors,
  placement: GarageVoucherPartnerPlacement = "partner",
): GarageVoucherNavKey[] {
  const sectionOf = (field: keyof GarageCaseVoucherErrors) =>
    field === "partnerName" && placement === "transfer"
      ? GarageVoucherNavKey.TRANSFER
      : (ERROR_SECTION[field] ?? GarageVoucherNavKey.INFO);
  const hit = new Set(
    (Object.keys(errors) as (keyof GarageCaseVoucherErrors)[])
      .filter((field) => errors[field])
      .map(sectionOf),
  );
  return ORDER.filter((key) => hit.has(key));
}
