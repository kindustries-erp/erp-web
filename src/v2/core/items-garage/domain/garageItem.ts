/** Ba tài khoản kế toán của hàng kho (khớp `GARAGE_ITEM_ACCOUNT_KEYS` của API) */
export const GARAGE_ITEM_ACCOUNT_KEYS = [
  "inventoryAccountId",
  "revenueAccountId",
  "cogsAccountId",
] as const;
export type GarageItemAccountKey = (typeof GARAGE_ITEM_ACCOUNT_KEYS)[number];

/** `ITEM`: ghi đè trên mã hàng; `GROUP`: theo nhóm hàng */
export enum GarageItemAccountSource {
  ITEM = "ITEM",
  GROUP = "GROUP",
}

export type GarageItemAccountValues = Record<
  GarageItemAccountKey,
  string | null
>;

/** Tài khoản hiệu lực: ghi đè trên mã hàng trước, nhóm hàng sau */
export interface GarageItemEffectiveAccounts extends GarageItemAccountValues {
  sources: Record<GarageItemAccountKey, GarageItemAccountSource | null>;
}

export const emptyGarageItemAccounts = (): GarageItemAccountValues => ({
  inventoryAccountId: null,
  revenueAccountId: null,
  cogsAccountId: null,
});

export interface GarageItem {
  id: string;
  itemCode: string;
  itemName: string;
  unit?: string | null;
  itemType?: string | null;
  itemGroup?: string | null;
  /** Dịch vụ gia công ngoài (GCN); chỉ có ở loại DV */
  isOutsourced?: boolean;
  /** Đơn giá bán; `null` là chưa có giá */
  unitPrice?: number | null;
  /** Giá mua (giá nhập), dùng làm giá vốn dòng báo giá; `null` là chưa có giá */
  purchasePrice?: number | null;
  /** Tài khoản ghi đè trên mã hàng; `null` là lấy theo nhóm */
  inventoryAccountId?: string | null;
  revenueAccountId?: string | null;
  cogsAccountId?: string | null;
  effectiveAccounts?: GarageItemEffectiveAccounts | null;
  createdAt?: string | null;
  updatedAt?: string | null;
}

/** Loại hàng garage (khớp `GARAGE_ITEM_TYPES` của API), cũng là tiền tố mã */
export enum GarageItemType {
  VF = "VF",
  PT = "PT",
  VT = "VT",
  DV = "DV",
  CK = "CK",
  CCDC = "CCDC",
  HC = "HC",
}

export const GARAGE_ITEM_TYPES = Object.values(GarageItemType);

export interface GarageItemFormValue extends GarageItemAccountValues {
  itemCode: string;
  itemName: string;
  unit: string;
  itemType: string;
  itemGroup: string;
  /** Dịch vụ gia công ngoài (GCN); chỉ có nghĩa khi loại là DV */
  isOutsourced: boolean;
  /** Giá bán; `null` là ô trống (chưa có giá) */
  unitPrice: number | null;
  /** Giá mua; `null` là ô trống (chưa có giá) */
  purchasePrice: number | null;
}

export const emptyGarageItemForm = (): GarageItemFormValue => ({
  itemCode: "",
  itemName: "",
  unit: "",
  itemType: "",
  itemGroup: "",
  isOutsourced: false,
  unitPrice: null,
  purchasePrice: null,
  ...emptyGarageItemAccounts(),
});
