import { V2Badge, V2TableText, V2Text } from "@/v2/shared/components";
import type { V2Column } from "@/v2/shared/components";
import { ColumnValueType, TableColumnAlign } from "@/v2/shared/types/v2-table";
import type { InvoiceItemLinkRow } from "../../../domain/invoiceStock";
import {
  INVOICE_ITEM_LINK_STATUS_VARIANT as STATUS_VARIANT,
  invoiceDirectionLabel,
  invoiceItemLinkStatusLabel,
} from "./invoiceItemLinkLabels";
import { buildInvoiceReceiptColumn } from "./InvoiceItemLinkTable.receiptColumn";
import { buildInvoiceSubstituteColumns } from "./InvoiceItemLinkTable.substituteColumns";

type Translate = (key: string, fallback?: string) => string;
const num = (value: number) => Number(value ?? 0).toLocaleString("vi-VN");

const text = (value: string | null | undefined) => (
  <V2Text as="span" variant="body-sm" className="block truncate">
    {value || "—"}
  </V2Text>
);

/** Cột bảng dòng hóa đơn; bấm số hóa đơn hoặc mã hàng để mở ghép tay khi có `onMatch`; cột phiếu nhập chỉ có khi truyền `receipt` */
export const buildInvoiceItemLinkColumns = (
  t: Translate,
  onMatch?: (row: InvoiceItemLinkRow) => void,
  receipt?: { onPick?: (row: InvoiceItemLinkRow) => void },
): V2Column<InvoiceItemLinkRow>[] => [
  {
    key: "invoiceDate",
    label: t("v2.inventoryMovements.invoiceStock.link.invoiceDate", "Ngày HĐ"),
    size: 120,
    enableResizing: true,
    align: TableColumnAlign.RIGHT,
    mobileSlot: "meta",
    filter: { valueType: ColumnValueType.DATE },
    cell: (row) =>
      row.invoiceDate
        ? new Intl.DateTimeFormat("vi-VN").format(new Date(row.invoiceDate))
        : "—",
  },
  {
    key: "invoiceNo",
    label: t("v2.inventoryMovements.invoiceStock.link.invoiceNo", "Số HĐ"),
    size: 130,
    enableResizing: true,
    mobileSlot: "title",
    cell: (row) => (
      <V2TableText
        text={row.invoiceNo}
        enableCopy
        onTextClick={onMatch ? () => onMatch(row) : undefined}
      />
    ),
  },
  {
    key: "direction",
    label: t("v2.inventoryMovements.invoiceStock.link.direction", "Loại"),
    size: 110,
    enableResizing: true,
    mobileSlot: "hidden",
    filter: { valueType: ColumnValueType.SELECT },
    cell: (row) => (
      <V2Badge variant={row.direction === "IN" ? "success" : "warning"}>
        {invoiceDirectionLabel(t, row.direction)}
      </V2Badge>
    ),
  },
  {
    key: "partnerName",
    label: t("v2.inventoryMovements.invoiceStock.link.partnerName", "Đối tác"),
    size: 220,
    enableResizing: true,
    mobileSlot: "hidden",
    cell: (row) => text(row.partnerName),
  },
  {
    key: "description",
    label: t(
      "v2.inventoryMovements.invoiceStock.link.description",
      "Tên hàng trên hóa đơn",
    ),
    size: 300,
    enableResizing: true,
    mobileSlot: "subtitle",
    cell: (row) => text(row.description),
  },
  {
    key: "unit",
    label: t("v2.inventoryMovements.balance.unit", "ĐVT"),
    size: 80,
    enableResizing: true,
    mobileSlot: "hidden",
    cell: (row) => row.unit ?? "—",
  },
  {
    key: "qty",
    label: t("v2.inventoryMovements.invoiceStock.link.qty", "Số lượng"),
    size: 100,
    enableResizing: true,
    align: TableColumnAlign.RIGHT,
    mobileSlot: "meta",
    cell: (row) => num(row.qty),
  },
  {
    key: "unitPrice",
    label: t("v2.inventoryMovements.invoiceStock.link.unitPrice", "Đơn giá"),
    size: 120,
    enableResizing: true,
    align: TableColumnAlign.RIGHT,
    mobileSlot: "hidden",
    cell: (row) => num(row.unitPrice),
  },
  {
    key: "status",
    label: t("v2.inventoryMovements.invoiceStock.link.status", "Trạng thái"),
    size: 170,
    enableResizing: true,
    mobileSlot: "badge",
    filter: { valueType: ColumnValueType.SELECT },
    cell: (row) => (
      <V2Badge variant={STATUS_VARIANT[row.status] ?? "outline"}>
        {invoiceItemLinkStatusLabel(t, row.status)}
      </V2Badge>
    ),
  },
  {
    key: "itemCode",
    label: t(
      "v2.inventoryMovements.invoiceStock.link.itemCode",
      "Mã hàng ghép",
    ),
    size: 170,
    enableResizing: true,
    mobileSlot: "hidden",
    cell: (row) =>
      row.itemCode ? (
        <V2TableText
          text={row.itemCode}
          enableCopy
          onTextClick={onMatch ? () => onMatch(row) : undefined}
        />
      ) : (
        "—"
      ),
  },
  {
    key: "itemName",
    label: t(
      "v2.inventoryMovements.invoiceStock.link.itemName",
      "Tên hàng ghép",
    ),
    size: 220,
    enableResizing: true,
    mobileSlot: "hidden",
    cell: (row) =>
      text(
        row.invoiceItemCode
          ? `${row.itemName ?? ""} · ${t("v2.inventoryMovements.invoiceStock.substitute.onInvoice", "trên hóa đơn")}: ${row.invoiceItemCode}`
          : row.itemName,
      ),
  },
  ...(receipt ? [buildInvoiceReceiptColumn(t, receipt.onPick)] : []),
  ...buildInvoiceSubstituteColumns(t),
  {
    key: "note",
    label: t("v2.inventoryMovements.invoiceStock.link.note", "Ghi chú"),
    size: 260,
    enableResizing: true,
    mobileSlot: "hidden",
    cell: (row) => text(row.note),
  },
];
