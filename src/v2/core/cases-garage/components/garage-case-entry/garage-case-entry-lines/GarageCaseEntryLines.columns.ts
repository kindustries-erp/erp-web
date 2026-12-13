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
  DISCOUNT = "discount",
  TAX_RATE = "taxRate",
  AMOUNT = "amount",
  ACTIONS = "actions",
}

const C = GarageEntryLineColumn;
const LAYOUT: Record<GarageEntryLineColumn, V2DrawerLinesLayout> = {
  [C.INDEX]: { width: 36, align: "right" },
  [C.TYPE]: { width: 56, align: "center" },
  [C.CODE]: { width: 120 },
  [C.NAME]: { grow: true, minWidth: 160, wrap: true },
  [C.UNIT]: { width: 64 },
  [C.QUANTITY]: { width: 76, align: "right" },
  [C.UNIT_PRICE]: { width: 100, align: "right" },
  [C.DISCOUNT]: { width: 112, align: "right" },
  [C.TAX_RATE]: { width: 68, align: "right" },
  [C.AMOUNT]: { width: 108, align: "right" },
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
  [C.DISCOUNT]: "Chiết khấu",
  [C.TAX_RATE]: "Thuế suất",
  [C.AMOUNT]: "Thành tiền",
  [C.ACTIONS]: "",
};

export function buildGarageEntryLineColumns(
  t: Translate,
): V2DrawerLinesColumn[] {
  return Object.values(GarageEntryLineColumn).map((id) => ({
    id,
    header:
      id === C.INDEX || id === C.ACTIONS
        ? FALLBACK[id]
        : t(`v2.garageCaseEntry.columns.${id}`, FALLBACK[id]),
    ...LAYOUT[id],
  }));
}
