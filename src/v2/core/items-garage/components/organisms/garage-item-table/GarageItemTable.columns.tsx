import { V2TableText } from "@/v2/shared/components/molecules/v2-table-text";
import type { V2Column } from "@/v2/shared/components/organisms/v2-standard-table";
import { ColumnValueType, TableColumnAlign } from "@/v2/shared/types/v2-table";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import type { GarageItem } from "../../../domain/garageItem";
import { formatGarageItemPrice } from "../../../domain/garageItemRules";

type Translate = (key: string, fallback?: string) => string;

const value = (text?: string | number | null) =>
  text === null || text === undefined || text === "" ? "—" : String(text);

const textColumn = (
  t: Translate,
  key: "itemName" | "unit" | "itemType" | "itemGroup",
  fallback: string,
  size: number,
): V2Column<GarageItem> => ({
  key,
  label: t(`v2.itemsGarage.columns.${key}`, fallback),
  size,
  enableResizing: true,
  mobileSlot: key === "itemName" ? "title" : "meta",
  filter: {
    valueType: ColumnValueType.TEXT,
    showBlankOption: key !== "itemName",
  },
  cell: (row) => (
    <V2Text as="span" className="block truncate">
      {value(row[key])}
      {key === "itemType" && row.isOutsourced
        ? ` · ${t("v2.itemsGarage.outsourcedShort", "GCN")}`
        : null}
    </V2Text>
  ),
});

/** Cột STT do V2StandardTable tự render (`__index`), không khai báo ở đây */
/** Cột giá (giá mua, giá bán): số canh phải, lọc theo số. */
const priceColumn = (
  t: Translate,
  key: "unitPrice" | "purchasePrice",
  fallback: string,
  mobileSlot: "meta" | "hidden",
): V2Column<GarageItem> => ({
  key,
  label: t(`v2.itemsGarage.columns.${key}`, fallback),
  size: 130,
  enableResizing: true,
  align: TableColumnAlign.RIGHT,
  mobileSlot,
  filter: { valueType: ColumnValueType.NUMBER },
  cell: (row) => (
    <V2Text as="span" className="block text-right tabular-nums">
      {formatGarageItemPrice(row[key])}
    </V2Text>
  ),
});

export const buildGarageItemsColumns = (
  t: Translate,
  openDetail: (id: string) => void,
): V2Column<GarageItem>[] => [
  {
    key: "itemCode",
    label: t("v2.itemsGarage.columns.itemCode", "Mã hàng"),
    size: 150,
    enableResizing: true,
    mobileSlot: "subtitle",
    filter: { valueType: ColumnValueType.TEXT },
    cell: (row) => (
      <V2TableText
        text={value(row.itemCode)}
        enableCopy
        onDetailClick={() => openDetail(row.id)}
      />
    ),
  },
  textColumn(t, "itemName", "Tên hàng", 280),
  textColumn(t, "unit", "ĐVT", 90),
  textColumn(t, "itemType", "Loại", 90),
  textColumn(t, "itemGroup", "Nhóm", 120),
  priceColumn(t, "purchasePrice", "Giá mua", "hidden"),
  priceColumn(t, "unitPrice", "Giá bán", "meta"),
  {
    key: "createdAt",
    label: t("v2.itemsGarage.columns.createdAt", "Ngày tạo"),
    size: 120,
    enableResizing: true,
    align: TableColumnAlign.RIGHT,
    mobileSlot: "hidden",
    filter: { valueType: ColumnValueType.DATE },
    cell: (row) =>
      row.createdAt
        ? new Intl.DateTimeFormat("vi-VN").format(new Date(row.createdAt))
        : "—",
  },
];
