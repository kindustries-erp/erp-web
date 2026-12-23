import type { LineItemSearchPick } from "@/v2/shared/context/LineItemSearchFieldContext";
import type { GarageItemOption } from "../api/garageItemOptions";

/** Mã hàng garage sang dữ liệu điền dòng: giá bán là đơn giá, giá mua là giá vốn. */
export const toGarageItemPick = (
  item: GarageItemOption,
): LineItemSearchPick => ({
  itemCode: item.itemCode,
  itemName: item.itemName,
  unit: item.unit ?? undefined,
  itemType: item.itemType ?? undefined,
  isOutsourced: item.isOutsourced ?? false,
  unitPrice: item.unitPrice ?? undefined,
  unitCost: item.purchasePrice ?? undefined,
});
