import type { V2FormFieldConfig } from "@/v2/shared/components/molecules/v2-form-grid";
import type { GarageCaseVoucherDraft } from "../garageCaseVoucherDraft.helper";

/** Số cột của form phiếu: 2 (modal) hoặc 4 (drawer rộng ở màn lớn). */
export type GarageVoucherColumns = 2 | 4;

const GRID: Record<GarageVoucherColumns, string> = {
  2: "grid grid-cols-1 md:grid-cols-2 gap-4",
  4: "grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-x-4 gap-y-3",
};

/** Ô chiếm cả hàng (slot phiếu DV, ghi chú). */
const FULL: Record<GarageVoucherColumns, string> = {
  2: "md:col-span-2",
  4: "sm:col-span-2 xl:col-span-4",
};

/** Slot đối tượng ở lưới 4 cột: rộng 2 ô, cùng hàng Bên trả (1 ô) và Biển số (1 ô) trên desktop. */
const PARTNER_4 = "sm:col-span-2 xl:col-span-2";

/** Độ rộng ô ở lưới 4 cột; ô không khai báo rộng 1 cột (Số tiền, Ngày, Hình thức, Nội dung...). */
const WIDTH_4: Partial<Record<keyof GarageCaseVoucherDraft, string>> = {
  // Loại phiếu chiếm cả hàng: radio Thu/Chi và công tắc dự kiến nằm chung.
  voucherType: FULL[4],
  note: FULL[4],
};

/** Ô ẩn nhãn ở lưới 4 cột: tiêu đề nhóm hoặc chính lựa chọn đã nói rõ, đỡ một dòng chiều cao. */
const HIDE_LABEL_4: readonly (keyof GarageCaseVoucherDraft)[] = [
  "voucherType",
  "note",
];

export const garageVoucherGridClass = (columns: GarageVoucherColumns) =>
  GRID[columns];

/** Hàng Đính kèm + Ghi chú: hai nhóm cạnh nhau ở drawer rộng để vừa một màn hình, còn lại xếp dọc. */
export const garageVoucherExtrasClass = (columns: GarageVoucherColumns) =>
  columns === 4 ? "grid grid-cols-1 gap-3 md:grid-cols-2" : "contents";

/** Drawer 4 cột đã có `gap` giữa các nhóm, bỏ lề dưới mặc định của DrawerSection để khỏi cộng đôi. */
export const garageVoucherSectionClass = (columns: GarageVoucherColumns) =>
  columns === 4 ? "mb-0" : undefined;

export const garageVoucherFullClass = (columns: GarageVoucherColumns) =>
  FULL[columns];

/** Slot đối tượng: 2 ô ở lưới 4 cột; ở lưới 2 cột chiếm một ô, cạnh Bên trả. */
export const garageVoucherHalfClass = (columns: GarageVoucherColumns) =>
  columns === 4 ? PARTNER_4 : "";

/** Áp độ rộng ô theo số cột; lưới 2 cột giữ nguyên `colSpan` của cấu hình ô. */
export function layoutGarageVoucherFields(
  fields: V2FormFieldConfig<GarageCaseVoucherDraft>[],
  columns: GarageVoucherColumns,
): V2FormFieldConfig<GarageCaseVoucherDraft>[] {
  if (columns === 2) return fields;
  return fields.map((field) => ({
    ...field,
    colSpan: undefined,
    className: WIDTH_4[field.name] ?? field.className,
    hideLabel: HIDE_LABEL_4.includes(field.name),
  }));
}
