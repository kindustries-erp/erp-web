import { V2Text } from "@/v2/shared/components";
import type { V2Column } from "@/v2/shared/components";
import { ColumnValueType } from "@/v2/shared/types/v2-table";
import type { StockBalanceRow } from "../../../domain/stockBalance";

type Translate = (key: string, fallback?: string) => string;

const textCell = (value?: string | null) => (
  <V2Text as="span" variant="body-sm" className="block truncate">
    {value || "—"}
  </V2Text>
);

/** Cột lấy từ danh mục mã hàng (API trả khi ledger nối danh mục): loại hàng và nhóm sản phẩm */
export const buildStockBalanceCatalogColumns = (
  t: Translate,
): V2Column<StockBalanceRow>[] => [
  {
    key: "itemType",
    label: t("v2.inventoryMovements.balance.itemType", "Loại hàng"),
    size: 110,
    enableResizing: true,
    mobileSlot: "hidden",
    filter: { valueType: ColumnValueType.SELECT },
    cell: (row) => textCell(row.itemType),
  },
  {
    key: "itemGroup",
    label: t("v2.inventoryMovements.balance.itemGroup", "Nhóm sản phẩm"),
    size: 150,
    enableResizing: true,
    mobileSlot: "hidden",
    filter: { valueType: ColumnValueType.SELECT },
    cell: (row) => textCell(row.itemGroup),
  },
];
