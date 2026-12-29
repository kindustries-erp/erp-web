import type {
  V2DrawerLinesColumn,
  V2DrawerLinesLayout,
} from "@/v2/shared/components/organisms/v2-drawer-lines-table";

type Translate = (key: string, fallback: string) => string;

/** Cột của bảng nhập dòng; `id` dùng để render ô ở `GarageCaseEntryLineCell`. */
export enum GarageEntryLineColumn {
  INDEX = "index",
  TYPE = "type",
  CODE = "code",
  NAME = "name",
  UNIT = "unit",
  QUANTITY = "quantity",
  UNIT_PRICE = "unitPrice",
  DISCOUNT_RATE = "discountRate",
  DISCOUNT = "discount",
  /** Bảng gọn: % và tiền chiết khấu chung một ô. */
  DISCOUNT_PAIR = "discountPair",
  AMOUNT = "amount",
  TAX_RATE = "taxRate",
  TAX_AMOUNT = "taxAmount",
  AFTER_TAX_AMOUNT = "afterTaxAmount",
  ACTIONS = "actions",
}

const C = GarageEntryLineColumn;
const GARAGE_ENTRY_LINE_LAYOUT: Record<
  GarageEntryLineColumn,
  V2DrawerLinesLayout
> = {
  [C.INDEX]: { width: 36, align: "right" },
  [C.TYPE]: { width: 56, align: "center" },
  [C.CODE]: { width: 120 },
  [C.NAME]: { grow: true, minWidth: 180, wrap: true },
  [C.UNIT]: { width: 64 },
  [C.QUANTITY]: { width: 76, align: "right" },
  [C.UNIT_PRICE]: { width: 132, align: "right" },
  [C.DISCOUNT_RATE]: { width: 72, align: "right" },
  [C.DISCOUNT]: { width: 112, align: "right" },
  [C.DISCOUNT_PAIR]: { width: 164, align: "right" },
  [C.AMOUNT]: { width: 118, align: "right" },
  [C.TAX_RATE]: { width: 68, align: "right" },
  [C.TAX_AMOUNT]: { width: 104, align: "right" },
  [C.AFTER_TAX_AMOUNT]: { width: 118, align: "right" },
  [C.ACTIONS]: { width: 56, align: "center" },
};
const FALLBACK: Record<GarageEntryLineColumn, string> = {
  [C.INDEX]: "#",
  [C.TYPE]: "Loại",
  [C.CODE]: "Mã SP",
  [C.NAME]: "Tên SP-DV",
  [C.UNIT]: "ĐVT",
  [C.QUANTITY]: "Số lượng",
  [C.UNIT_PRICE]: "Đơn giá",
  [C.DISCOUNT_RATE]: "CK (%)",
  [C.DISCOUNT]: "Chiết khấu",
  [C.DISCOUNT_PAIR]: "Chiết khấu (% / đ)",
  [C.AMOUNT]: "Thành tiền trước thuế",
  [C.TAX_RATE]: "Thuế suất",
  [C.TAX_AMOUNT]: "Tiền thuế",
  [C.AFTER_TAX_AMOUNT]: "Thành tiền sau thuế",
  [C.ACTIONS]: "",
};

const TAX_COLUMNS = new Set<GarageEntryLineColumn>([
  C.TAX_RATE,
  C.TAX_AMOUNT,
  C.AFTER_TAX_AMOUNT,
]);

const FULL_COLUMNS = Object.values(GarageEntryLineColumn).filter(
  (id) => id !== C.DISCOUNT_PAIR,
);

/** Bảng gọn ở tab Chi tiết: gộp chiết khấu, thuế chỉ còn thuế suất (tiền thuế xem ở khối tổng cột báo giá). */
const COMPACT_COLUMNS: readonly GarageEntryLineColumn[] = [
  C.INDEX,
  C.TYPE,
  C.CODE,
  C.NAME,
  C.UNIT,
  C.QUANTITY,
  C.UNIT_PRICE,
  C.DISCOUNT_PAIR,
  C.TAX_RATE,
  C.AMOUNT,
  C.ACTIONS,
];

/**
 * Bảng gọn: tổng các cột (kể cả thuế suất) phải vừa chỗ còn lại cạnh cột Thông tin báo giá ở màn hình 1440, nếu không
 * cột Thành tiền bị đẩy ra ngoài.
 */
const COMPACT_LAYOUT: Partial<
  Record<GarageEntryLineColumn, V2DrawerLinesLayout>
> = {
  [C.INDEX]: { width: 28 },
  [C.TYPE]: { width: 48 },
  [C.CODE]: { width: 88 },
  [C.NAME]: { minWidth: 130 },
  [C.UNIT]: { width: 48 },
  [C.QUANTITY]: { width: 56 },
  [C.UNIT_PRICE]: { width: 108 },
  [C.DISCOUNT_PAIR]: { width: 152 },
  [C.TAX_RATE]: { width: 60 },
  [C.AMOUNT]: { width: 96 },
  [C.ACTIONS]: { width: 44 },
};
/** Cột hẹp dùng tiêu đề ngắn. */
const COMPACT_HEADER: Partial<Record<GarageEntryLineColumn, string>> = {
  [C.QUANTITY]: "SL",
  [C.TAX_RATE]: "Thuế %",
};
/** Chỗ cho nhãn "Đã sửa ở ERP" và nút trả về giá trị KGara khi xem. */
const COMPACT_OVERRIDDEN_WIDTH = 128;

/** Cột hiện: bỏ nhóm thuế khi không xuất hóa đơn. Giá vốn và GCN chỉ có ở modal Thông tin nội bộ. */
export function getGarageEntryVisibleColumns(
  showTax = true,
  compact = false,
): GarageEntryLineColumn[] {
  return (compact ? COMPACT_COLUMNS : FULL_COLUMNS).filter(
    (id) => showTax || !TAX_COLUMNS.has(id),
  );
}

export function buildGarageEntryLineColumns(
  t: Translate,
  showTax = true,
  compact = false,
  overridden = false,
): V2DrawerLinesColumn[] {
  return getGarageEntryVisibleColumns(showTax, compact).map((id) => ({
    id,
    header:
      id === C.INDEX || id === C.ACTIONS
        ? FALLBACK[id]
        : id === C.AMOUNT && (compact || !showTax)
          ? t("v2.garageCaseEntry.columns.amountNoTax", "Thành tiền")
          : compact && COMPACT_HEADER[id]
            ? t(`v2.garageCaseEntry.columns.${id}Short`, COMPACT_HEADER[id])
            : t(`v2.garageCaseEntry.columns.${id}`, FALLBACK[id]),
    ...GARAGE_ENTRY_LINE_LAYOUT[id],
    ...(compact ? COMPACT_LAYOUT[id] : undefined),
    ...(compact && overridden && id === C.ACTIONS
      ? { width: COMPACT_OVERRIDDEN_WIDTH }
      : undefined),
  }));
}
