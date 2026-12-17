import { formatNumber } from "@/v2/shared/utils/v2TableFormat";
import type { GarageItemFormValue } from "./garageItem";

/** Trường bắt buộc, theo thứ tự hiển thị trên form */
export const REQUIRED_GARAGE_ITEM_FIELDS = ["itemCode", "itemName"] as const;

export type GarageItemFormError = (typeof REQUIRED_GARAGE_ITEM_FIELDS)[number];

/** Trả về trường bắt buộc đầu tiên đang trống, hoặc null nếu hợp lệ */
export const validateGarageItemForm = (
  form: GarageItemFormValue,
): GarageItemFormError | null =>
  REQUIRED_GARAGE_ITEM_FIELDS.find((name) => !form[name].trim()) ?? null;

export const isGarageItemFormDirty = (
  form: GarageItemFormValue,
  initial: GarageItemFormValue,
): boolean => JSON.stringify(form) !== JSON.stringify(initial);

/** Đơn giá dạng số có phân cách nghìn; chưa có giá thì "—" */
export const formatGarageItemPrice = (price?: number | null) =>
  price === null || price === undefined ? "—" : formatNumber(price);
