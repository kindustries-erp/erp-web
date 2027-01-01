import {
  V2TableDateCell,
  headerFilter,
  type V2Column,
} from "@/v2/shared/components";
import type {
  InvoiceDirection,
  InvoiceRow,
} from "../../../domain/invoice.types";
import { InvoiceCopyCell } from "../../molecules/invoice-copy-cell";
import { V2InvoiceNoCell } from "../../molecules/v2-invoice-no-cell";
import { invoicePeriodColumn } from "./invoiceColumns.period";
import type { InvoiceTranslateFn } from "./invoiceShape.columns";

/** Cột nhận diện hóa đơn: ngày, số, ký hiệu, đối tác, MST; mỗi giá trị một cột để lọc riêng. */
export const getIdentityInvoiceColumns = (
  t: InvoiceTranslateFn,
  onOpen: (id: string) => void,
  direction: InvoiceDirection,
): V2Column<InvoiceRow>[] => [
  {
    key: "invoiceDate",
    ...headerFilter.date(t("v2.invoices.columns.invoiceDate", "Ngày lập")),
    size: 124,
    mobileSlot: "meta",
    cell: (row) => <V2TableDateCell date={row.invoiceDate} />,
  },
  invoicePeriodColumn(t),
  {
    key: "invoiceNo",
    ...headerFilter(t("v2.invoices.columns.invoiceNo", "Số HĐ"), {
      showBlankOption: true,
    }),
    size: 150,
    mobileSlot: "title",
    cell: (row) => (
      <V2InvoiceNoCell
        invoice={row}
        onOpen={() => onOpen(row.id)}
        onOpenRelated={onOpen}
        showSerial={false}
      />
    ),
  },
  {
    key: "serialNo",
    ...headerFilter(t("v2.invoices.columns.serialNo", "Ký hiệu HĐ"), {
      showBlankOption: true,
    }),
    size: 134,
    mobileSlot: "meta",
    cell: (row) => (
      <InvoiceCopyCell
        value={row.serialNo}
        copyLabel={t("v2.invoices.columns.copySerialNo", "Copy Ký hiệu")}
        mono
      />
    ),
  },
  {
    key: "partner",
    ...headerFilter(t("v2.invoices.columns.partner", "Đối tác")),
    size: 300,
    mobileSlot: "subtitle",
    cell: (row) => (
      <InvoiceCopyCell
        value={
          row.partner || (direction === "IN" ? row.sellerName : row.buyerName)
        }
        copyLabel={t("v2.invoices.columns.copyPartner", "Copy tên đối tác")}
      />
    ),
  },
  {
    key: "taxCode",
    ...headerFilter(t("v2.invoices.columns.taxCode", "MST"), {
      showBlankOption: true,
    }),
    size: 150,
    mobileSlot: "meta",
    cell: (row) => (
      <InvoiceCopyCell
        value={
          row.taxCode ||
          (direction === "IN" ? row.sellerTaxCode : row.buyerTaxCode)
        }
        copyLabel={t("v2.invoices.columns.copyTaxCode", "Copy MST")}
        mono
      />
    ),
  },
];
