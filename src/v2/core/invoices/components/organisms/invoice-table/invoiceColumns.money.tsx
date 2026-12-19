import { headerFilter, type V2Column } from "@/v2/shared/components";
import { TableColumnAlign } from "@/v2/shared/types/v2-table";
import type { InvoiceRow } from "../../../domain/invoice.types";
import {
  isCountedInvoice,
  resolveInvoiceGross,
} from "../../../domain/rules/invoiceAmount.rule";
import { InvoiceMoneyCell } from "../../molecules/invoice-money-cell";
import type { InvoiceTranslateFn } from "./invoiceShape.columns";

interface MoneyColumnInput {
  key: string;
  label: string;
  size: number;
  mobileSlot: V2Column<InvoiceRow>["mobileSlot"];
  read: (row: InvoiceRow) => number;
  remaining?: (row: InvoiceRow) => number | null | undefined;
}

/** Cột tiền: hóa đơn không còn giá trị vẫn hiện số (gạch ngang) nhưng không vào phép cộng. */
const moneyColumn = ({
  key,
  label,
  size,
  mobileSlot,
  read,
  remaining,
}: MoneyColumnInput): V2Column<InvoiceRow> => ({
  key,
  ...headerFilter.amount(label),
  size,
  align: TableColumnAlign.RIGHT,
  mobileSlot,
  accessor: read,
  cell: (row) => (
    <InvoiceMoneyCell
      value={read(row)}
      counted={isCountedInvoice(row)}
      remainingAfter={remaining?.(row)}
    />
  ),
  summary: {
    variant: "amount",
    metricTitle: label,
    accessor: (row) => (isCountedInvoice(row) ? read(row) : 0),
  },
});

/**
 * Đọc ngang: Tiền hàng − Chiết khấu = Trước thuế; Trước thuế + Thuế = Tổng tiền.
 * Chiết khấu giữ đúng số trên XML để lọc, sắp xếp theo số nhìn thấy; phép tính ghi ở tên cột.
 */
export const getMoneyInvoiceColumns = (
  t: InvoiceTranslateFn,
): V2Column<InvoiceRow>[] => [
  moneyColumn({
    key: "grossAmount",
    label: t("v2.invoices.columns.grossAmount", "Tiền hàng"),
    size: 150,
    mobileSlot: "hidden",
    read: resolveInvoiceGross,
  }),
  moneyColumn({
    key: "discountAmount",
    label: t("v2.invoices.columns.discountAmount", "(−) Chiết khấu"),
    size: 140,
    mobileSlot: "hidden",
    read: (row) => row.discountAmount ?? 0,
  }),
  moneyColumn({
    key: "preVatAmount",
    label: t("v2.invoices.columns.preVatAmount", "Tiền trước thuế"),
    size: 150,
    mobileSlot: "hidden",
    read: (row) => row.preVatAmount ?? row.preVat,
  }),
  moneyColumn({
    key: "vatAmount",
    label: t("v2.invoices.columns.vatAmount", "(+) Tiền thuế"),
    size: 140,
    mobileSlot: "hidden",
    read: (row) => row.vatAmount ?? row.vat,
  }),
  moneyColumn({
    key: "totalAmount",
    label: t("v2.invoices.columns.totalAmount", "Tổng tiền"),
    size: 160,
    mobileSlot: "meta",
    read: (row) => row.totalAmount ?? row.total,
    remaining: (row) => row.adjustedTotalAmount,
  }),
];

const readNetOff = (row: InvoiceRow) => row.netOffAmount ?? row.paid;

/** Đã cấn trừ và còn lại, ở chế độ xem đối soát. */
export const getSettlementInvoiceColumns = (
  t: InvoiceTranslateFn,
): V2Column<InvoiceRow>[] => [
  moneyColumn({
    key: "netOffAmount",
    label: t("v2.invoices.columns.netOffAmount", "Đã cấn trừ"),
    size: 150,
    mobileSlot: "meta",
    read: readNetOff,
  }),
  moneyColumn({
    key: "remainingAmount",
    label: t("v2.invoices.columns.remainingAmount", "Còn lại"),
    size: 150,
    mobileSlot: "meta",
    read: (row) =>
      row.remainingAmount ?? (row.totalAmount ?? row.total) - readNetOff(row),
  }),
];
