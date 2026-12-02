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
  [C.INDEX]: { width: 44, align: "right" },
  [C.TYPE]: { width: 64, align: "center" },
  [C.CODE]: { width: 150 },
  [C.NAME]: { grow: true, minWidth: 200, wrap: true },
  [C.UNIT]: { width: 72 },
  [C.QUANTITY]: { width: 88, align: "right" },
  [C.UNIT_PRICE]: { width: 120, align: "right" },
  [C.DISCOUNT]: { width: 110, align: "right" },
  [C.TAX_RATE]: { width: 80, align: "right" },
  [C.AMOUNT]: { width: 130, align: "right" },
  [C.ACTIONS]: { width: 72, align: "center" },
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
