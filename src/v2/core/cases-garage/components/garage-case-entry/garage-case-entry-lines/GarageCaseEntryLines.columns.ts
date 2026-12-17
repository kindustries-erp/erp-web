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
  AMOUNT = "amount",
  TAX_RATE = "taxRate",
  TAX_AMOUNT = "taxAmount",
  AFTER_TAX_AMOUNT = "afterTaxAmount",
  ACTIONS = "actions",
}

const C = GarageEntryLineColumn;
export const GARAGE_ENTRY_LINE_LAYOUT: Record<
  GarageEntryLineColumn,
  V2DrawerLinesLayout
> = {
  [C.INDEX]: { width: 36, align: "right" },
  [C.TYPE]: { width: 56, align: "center" },
  [C.CODE]: { width: 120 },
  [C.NAME]: { grow: true, minWidth: 220, wrap: true },
  [C.UNIT]: { width: 64 },
  [C.QUANTITY]: { width: 76, align: "right" },
  [C.UNIT_PRICE]: { width: 100, align: "right" },
  [C.DISCOUNT_RATE]: { width: 72, align: "right" },
  [C.DISCOUNT]: { width: 112, align: "right" },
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

export function getGarageEntryVisibleColumns(
  showTax = true,
): GarageEntryLineColumn[] {
  return Object.values(GarageEntryLineColumn).filter(
    (id) => showTax || !TAX_COLUMNS.has(id),
  );
}

export function buildGarageEntryLineColumns(
  t: Translate,
  showTax = true,
): V2DrawerLinesColumn[] {
  return getGarageEntryVisibleColumns(showTax).map((id) => ({
    id,
    header:
      id === C.INDEX || id === C.ACTIONS
        ? FALLBACK[id]
        : id === C.AMOUNT && !showTax
          ? t("v2.garageCaseEntry.columns.amountNoTax", "Thành tiền")
          : t(`v2.garageCaseEntry.columns.${id}`, FALLBACK[id]),
    ...GARAGE_ENTRY_LINE_LAYOUT[id],
  }));
}
