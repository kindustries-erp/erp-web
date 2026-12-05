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

/** Ô rộng nửa hàng ở lưới 4 cột (Bên trả, slot đối tượng). */
const HALF_4 = "sm:col-span-2";

/** Độ rộng ô ở lưới 4 cột; ô không khai báo rộng 1 cột (Số tiền, Ngày, Hình thức, Nội dung...). */
const WIDTH_4: Partial<Record<keyof GarageCaseVoucherDraft, string>> = {
  // Loại phiếu chiếm cả hàng: radio Thu/Chi và công tắc dự kiến nằm chung.
  voucherType: FULL[4],
  // Bên trả nửa hàng, chung hàng với ô đối tượng bên phải.
  payerType: HALF_4,
  note: FULL[4],
};

export const garageVoucherGridClass = (columns: GarageVoucherColumns) =>
  GRID[columns];

export const garageVoucherFullClass = (columns: GarageVoucherColumns) =>
  FULL[columns];

export const garageVoucherHalfClass = (columns: GarageVoucherColumns) =>
  columns === 4 ? HALF_4 : FULL[2];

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
  }));
}
