import {
  emptyGarageItemAccounts,
  type GarageItemAccountValues,
} from "./garageItem";

/** Nhóm hàng garage: cấp tài khoản kho, doanh thu, giá vốn cho mã hàng trong nhóm */
export interface GarageItemGroup extends GarageItemAccountValues {
  id: string;
  groupCode: string;
  groupName: string;
  isActive: boolean;
  createdAt?: string | null;
  updatedAt?: string | null;
}

export interface GarageItemGroupFormValue extends GarageItemAccountValues {
  groupCode: string;
  groupName: string;
  isActive: boolean;
}

export const emptyGarageItemGroupForm = (): GarageItemGroupFormValue => ({
  groupCode: "",
  groupName: "",
  isActive: true,
  ...emptyGarageItemAccounts(),
});

export const toGarageItemGroupForm = (
  group: GarageItemGroup,
): GarageItemGroupFormValue => ({
  groupCode: group.groupCode ?? "",
  groupName: group.groupName ?? "",
  isActive: group.isActive ?? true,
  inventoryAccountId: group.inventoryAccountId ?? null,
  revenueAccountId: group.revenueAccountId ?? null,
  cogsAccountId: group.cogsAccountId ?? null,
});

/** Khớp `GARAGE_ITEM_GROUP_CODE_PATTERN` của API */
const GROUP_CODE_PATTERN = /^[A-Za-z0-9][A-Za-z0-9_-]*$/;

export type GarageItemGroupFormError = "groupCode" | "groupName";

/** Trả về trường đầu tiên chưa hợp lệ, hoặc null */
export const validateGarageItemGroupForm = (
  form: GarageItemGroupFormValue,
): GarageItemGroupFormError | null => {
  if (!GROUP_CODE_PATTERN.test(form.groupCode.trim())) return "groupCode";
  if (!form.groupName.trim()) return "groupName";
  return null;
};

export const isGarageItemGroupFormDirty = (
  form: GarageItemGroupFormValue,
  initial: GarageItemGroupFormValue,
): boolean => JSON.stringify(form) !== JSON.stringify(initial);
