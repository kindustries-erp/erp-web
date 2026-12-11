export interface GarageItem {
  id: string;
  itemCode: string;
  itemName: string;
  unit?: string | null;
  itemType?: string | null;
  itemGroup?: string | null;
  /** Đơn giá bán; `null` là chưa có giá */
  unitPrice?: number | null;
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

export interface GarageItemFormValue {
  itemCode: string;
  itemName: string;
  unit: string;
  itemType: string;
  itemGroup: string;
  /** `null` là ô trống (chưa có giá) */
  unitPrice: number | null;
}

export const emptyGarageItemForm = (): GarageItemFormValue => ({
  itemCode: "",
  itemName: "",
  unit: "",
  itemType: "",
  itemGroup: "",
  unitPrice: null,
});
