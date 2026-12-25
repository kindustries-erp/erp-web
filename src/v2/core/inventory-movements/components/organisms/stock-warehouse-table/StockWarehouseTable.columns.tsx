import { V2Badge, V2TableText, V2Text } from "@/v2/shared/components";
import type { V2Column } from "@/v2/shared/components";
import { ColumnValueType, TableColumnAlign } from "@/v2/shared/types/v2-table";
import {
  STOCK_WAREHOUSE_PURPOSES,
  type StockWarehouse,
} from "../../../domain/stockWarehouse";
import { stockWarehousePurposeLabel } from "../../molecules/stock-warehouse-select";

type Translate = (key: string, fallback?: string) => string;

const K = "v2.stockWarehouses";
const numberCell = (value: number) => (
  <V2Text as="span" variant="body-sm" className="block text-right tabular-nums">
    {value.toLocaleString("vi-VN")}
  </V2Text>
);

/** Cột bảng danh mục kho. `onOpen` bỏ trống thì mã kho không bấm được */
export const buildStockWarehouseColumns = (
  t: Translate,
  onOpen?: (row: StockWarehouse) => void,
): V2Column<StockWarehouse>[] => [
  {
    key: "code",
    label: t(`${K}.columns.code`, "Mã kho"),
    size: 130,
    enableResizing: true,
    filter: { valueType: ColumnValueType.TEXT },
    cell: (row) => (
      <V2TableText
        text={row.code}
        enableCopy
        onDetailClick={
          onOpen && row.purpose !== "TRANSIT" ? () => onOpen(row) : undefined
        }
      />
    ),
  },
  {
    key: "name",
    label: t(`${K}.columns.name`, "Tên kho"),
    size: 240,
    enableResizing: true,
    mobileSlot: "title",
    filter: { valueType: ColumnValueType.TEXT },
    cell: (row) => (
      <span className="flex items-center gap-2">
        <V2Text as="span" variant="body-sm">
          {row.name}
        </V2Text>
        {row.isDefault && (
          <V2Badge variant="outline">
            {t(`${K}.defaultBadge`, "Mặc định")}
          </V2Badge>
        )}
      </span>
    ),
  },
  {
    key: "branchName",
    label: t(`${K}.columns.branch`, "Chi nhánh"),
    size: 180,
    enableResizing: true,
    mobileSlot: "subtitle",
    filter: { valueType: ColumnValueType.TEXT },
    cell: (row) => <V2TableText text={row.branchName ?? "—"} />,
  },
  {
    key: "purpose",
    label: t(`${K}.columns.purpose`, "Mục đích"),
    size: 170,
    enableResizing: true,
    filter: {
      valueType: ColumnValueType.STATUS,
      filterOptions: STOCK_WAREHOUSE_PURPOSES.map((value) => ({
        value,
        label: stockWarehousePurposeLabel(t, value),
      })),
    },
    cell: (row) => (
      <V2Badge variant={row.purpose === "DEFECT" ? "warning" : "secondary"}>
        {stockWarehousePurposeLabel(t, row.purpose)}
      </V2Badge>
    ),
  },
  {
    key: "itemCount",
    label: t(`${K}.columns.itemCount`, "Số mã hàng"),
    size: 150,
    align: TableColumnAlign.RIGHT,
    filter: { valueType: ColumnValueType.NUMBER },
    cell: (row) => numberCell(row.itemCount),
  },
  {
    key: "qtyOnHand",
    label: t(`${K}.columns.qtyOnHand`, "Số lượng tồn"),
    size: 160,
    align: TableColumnAlign.RIGHT,
    filter: { valueType: ColumnValueType.NUMBER },
    cell: (row) => numberCell(row.qtyOnHand),
  },
  {
    key: "isActive",
    label: t(`${K}.columns.status`, "Trạng thái"),
    size: 130,
    cell: (row) => (
      <V2Badge variant={row.isActive ? "success" : "outline"}>
        {row.isActive
          ? t(`${K}.active`, "Đang dùng")
          : t(`${K}.inactive`, "Ngừng dùng")}
      </V2Badge>
    ),
  },
  {
    key: "note",
    label: t(`${K}.columns.note`, "Ghi chú"),
    size: 240,
    enableResizing: true,
    cell: (row) => <V2TableText text={row.note || "—"} />,
  },
];
