import { formatNumber } from "@/v2/shared/utils/v2TableFormat";
import { GarageItemType, type GarageItemFormValue } from "./garageItem";

export type GarageItemFormError = "itemType" | "itemCode" | "itemName";

/** Trường bắt buộc khi sửa, theo thứ tự hiển thị trên form */
export const REQUIRED_GARAGE_ITEM_FIELDS: readonly GarageItemFormError[] = [
  "itemCode",
  "itemName",
];
/** Tạo mới: bỏ trống mã thì server tự đặt theo loại, nên loại bắt buộc còn mã thì không */
export const REQUIRED_NEW_GARAGE_ITEM_FIELDS: readonly GarageItemFormError[] = [
  "itemType",
  "itemName",
];

/** Trả về trường bắt buộc đầu tiên đang trống, hoặc null nếu hợp lệ */
export const validateGarageItemForm = (
  form: GarageItemFormValue,
  creating = false,
): GarageItemFormError | null =>
  (creating
    ? REQUIRED_NEW_GARAGE_ITEM_FIELDS
    : REQUIRED_GARAGE_ITEM_FIELDS
  ).find((name) => !form[name].trim()) ?? null;

/** Chỉ dịch vụ (DV) mới có cờ gia công ngoài (GCN) */
export const canOutsourceGarageItem = (itemType?: string | null) =>
  itemType === GarageItemType.DV;

export const isGarageItemFormDirty = (
  form: GarageItemFormValue,
  initial: GarageItemFormValue,
): boolean => JSON.stringify(form) !== JSON.stringify(initial);

/** Đơn giá dạng số có phân cách nghìn; chưa có giá thì "—" */
export const formatGarageItemPrice = (price?: number | null) =>
  price === null || price === undefined ? "—" : formatNumber(price);
