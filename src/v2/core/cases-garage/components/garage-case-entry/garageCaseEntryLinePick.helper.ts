import type { LineItemSearchPick } from "@/v2/shared/context/LineItemSearchFieldContext";
import {
  createNewGarageCaseLineDraft,
  GARAGE_LINE_TYPE_SERVICE,
  garageLineTypeOfItem,
  isBlankGarageCaseLine,
  type GarageCaseEntryLineDraft,
} from "./garageCaseEntryLines.helper";

/**
 * Điền một mã hàng từ danh mục vào dòng: mã, tên, ĐVT, loại dòng, đơn giá (giá bán) và giá vốn (giá mua).
 * Mã dịch vụ gia công ngoài thì tự đánh dấu GCN. Danh mục thiếu tên, ĐVT hoặc giá nào thì giữ giá trị đang nhập.
 */
export const applyGarageItemPickToLine = (
  draft: GarageCaseEntryLineDraft,
  item: LineItemSearchPick,
): GarageCaseEntryLineDraft => ({
  ...draft,
  productCode: item.itemCode,
  productName: item.itemName || draft.productName,
  unitName: item.unit ?? draft.unitName,
  productTypeCode: garageLineTypeOfItem(item.itemType),
  unitPrice: item.unitPrice ?? draft.unitPrice,
  unitCost: item.unitCost ?? draft.unitCost,
  isOutsourced:
    garageLineTypeOfItem(item.itemType) === GARAGE_LINE_TYPE_SERVICE &&
    (item.isOutsourced ?? false),
});

/** Thêm mã hàng vào bảng: điền vào dòng trống cuối bảng, không có thì nối dòng mới khóa `key`. */
export function addGarageItemToLines(
  lines: readonly GarageCaseEntryLineDraft[],
  item: LineItemSearchPick,
  key: string,
  taxRate: number | null = null,
): GarageCaseEntryLineDraft[] {
  const last = lines[lines.length - 1];
  if (last && isBlankGarageCaseLine(last))
    return [...lines.slice(0, -1), applyGarageItemPickToLine(last, item)];
  const fresh = {
    ...createNewGarageCaseLineDraft(0, undefined, taxRate),
    key,
  };
  return [...lines, applyGarageItemPickToLine(fresh, item)];
}
