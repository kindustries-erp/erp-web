import { V2Badge, V2TableText, V2Text } from "@/v2/shared/components";
import type { V2Column } from "@/v2/shared/components";
import { ColumnValueType, TableColumnAlign } from "@/v2/shared/types/v2-table";
import {
  formatReceiptDay,
  type PendingReceiptLine,
} from "../../../domain/receiptInvoice";
import "../../../receiptInvoices.locale";

type Translate = (key: string, fallback?: string) => string;
const P = "v2.receiptInvoices";
/** Chờ lâu hơn số ngày này thì tô cảnh báo */
export const PENDING_INVOICE_WARNING_DAYS = 30;
const num = (value: number) => Number(value ?? 0).toLocaleString("vi-VN");
const text = (value: string | null | undefined) => (
  <V2Text as="span" variant="body-sm" className="block truncate">
    {value || "—"}
  </V2Text>
);

/** Cột bảng dòng phiếu nhập đang chờ hóa đơn; bấm số phiếu để xem phiếu, bấm "Có gợi ý" để chọn hóa đơn */
export const buildPendingReceiptLineColumns = (
  t: Translate,
  onView: (row: PendingReceiptLine) => void,
  onPick?: (row: PendingReceiptLine) => void,
): V2Column<PendingReceiptLine>[] => [
  {
    key: "receiptNo",
    label: t(`${P}.columns.receiptNo`, "Số phiếu"),
    size: 170,
    enableResizing: true,
    mobileSlot: "title",
    cell: (row) => (
      <V2TableText
        text={row.receiptNo}
        enableCopy
        onTextClick={() => onView(row)}
      />
    ),
  },
  {
    key: "receiptDate",
    label: t(`${P}.columns.receiptDate`, "Ngày nhập"),
    size: 120,
    enableResizing: true,
    align: TableColumnAlign.RIGHT,
    mobileSlot: "meta",
    filter: { valueType: ColumnValueType.DATE },
    cell: (row) => formatReceiptDay(row.receiptDate),
  },
  {
    key: "daysWaiting",
    label: t(`${P}.columns.days`, "Số ngày chờ"),
    size: 150,
    enableResizing: true,
    align: TableColumnAlign.RIGHT,
    mobileSlot: "meta",
    cell: (row) =>
      row.daysWaiting > PENDING_INVOICE_WARNING_DAYS ? (
        <V2Badge variant="warning">{num(row.daysWaiting)}</V2Badge>
      ) : (
        num(row.daysWaiting)
      ),
  },
  {
    key: "suggestionCount",
    label: t(`${P}.columns.suggestion`, "Gợi ý"),
    size: 160,
    enableResizing: true,
    mobileSlot: "badge",
    cell: (row) =>
      row.suggestionCount > 0 ? (
        <V2TableText
          text={`${t(`${P}.suggested`, "Có gợi ý")} (${num(row.suggestionCount)})`}
          onTextClick={onPick ? () => onPick(row) : undefined}
        />
      ) : (
        <V2Text as="span" variant="body-sm" className="text-muted-fg">
          {t(`${P}.noSuggestion`, "Chưa thấy hóa đơn")}
        </V2Text>
      ),
  },
  {
    key: "supplierName",
    label: t(`${P}.columns.supplier`, "Nhà cung cấp"),
    size: 220,
    enableResizing: true,
    mobileSlot: "subtitle",
    cell: (row) => text(row.supplierName),
  },
  {
    key: "itemCode",
    label: t(`${P}.columns.itemCode`, "Mã hàng"),
    size: 150,
    enableResizing: true,
    mobileSlot: "hidden",
    cell: (row) => text(row.itemCode),
  },
  {
    key: "itemName",
    label: t(`${P}.columns.itemName`, "Tên hàng"),
    size: 240,
    enableResizing: true,
    mobileSlot: "hidden",
    cell: (row) => text(row.itemName),
  },
  {
    key: "qty",
    label: t(`${P}.columns.received`, "Đã nhập"),
    size: 100,
    enableResizing: true,
    align: TableColumnAlign.RIGHT,
    mobileSlot: "hidden",
    cell: (row) => num(row.qty),
  },
  {
    key: "openQty",
    label: t(`${P}.columns.waiting`, "Chưa có hóa đơn"),
    size: 150,
    enableResizing: true,
    align: TableColumnAlign.RIGHT,
    mobileSlot: "hidden",
    cell: (row) => `${num(row.openQty)} ${row.unit ?? ""}`.trim(),
  },
  {
    key: "unitCost",
    label: t(`${P}.columns.price`, "Đơn giá"),
    size: 120,
    enableResizing: true,
    align: TableColumnAlign.RIGHT,
    mobileSlot: "hidden",
    cell: (row) => num(row.unitCost),
  },
  {
    key: "openAmount",
    label: t(`${P}.columns.openAmount`, "Giá trị chờ (VNĐ)"),
    size: 160,
    enableResizing: true,
    align: TableColumnAlign.RIGHT,
    mobileSlot: "meta",
    summary: { variant: "qty" },
    cell: (row) => num(row.openAmount),
  },
  {
    key: "orderNo",
    label: t(`${P}.columns.orderNo`, "Đơn mua"),
    size: 160,
    enableResizing: true,
    mobileSlot: "hidden",
    cell: (row) => text(row.orderNo),
  },
  {
    key: "branchName",
    label: t(`${P}.columns.branch`, "Chi nhánh"),
    size: 160,
    enableResizing: true,
    mobileSlot: "hidden",
    cell: (row) => text(row.branchName),
  },
];
