import { headerFilter, type V2Column } from "@/v2/shared/components";
import { V2TableDateCell } from "@/v2/shared/components/atoms/v2-table-date-cell";
import { TableColumnAlign } from "@/v2/shared/types/v2-table";
import type { InvoicePartnerLine } from "../../../domain/invoice.types";
import { V2InvoiceNoCell } from "../../molecules/v2-invoice-no-cell";
import {
  isInvoiceNoteLine,
  toVatPercent,
} from "../invoice-items-section/invoiceItems.rule";
import { formatInvoiceVatRate } from "../invoice-table/invoiceColumns.helper";
import type { InvoiceTranslateFn } from "../invoice-table/invoiceShape.columns";
import { numberColumn, struck, text } from "./invoicePartnerLines.cells";

const K = "v2.invoices.items";

/** Cột bảng kê dòng hàng của nhiều hóa đơn. Khóa cột trùng khóa lọc, sắp xếp và tổng của API. */
export const buildInvoicePartnerLineColumns = (
  t: InvoiceTranslateFn,
  onOpenInvoice: (id: string) => void,
): V2Column<InvoicePartnerLine>[] => [
  {
    key: "invoiceDate",
    ...headerFilter.date(t("v2.invoices.columns.invoiceDate", "Ngày lập")),
    size: 104,
    mobileSlot: "meta",
    cell: (row) => <V2TableDateCell date={row.invoiceDate} />,
  },
  {
    key: "invoiceNo",
    ...headerFilter(
      t("v2.invoices.columns.invoiceNoSerial", "Số / Ký hiệu HĐ"),
      {
        showBlankOption: true,
      },
    ),
    size: 210,
    mobileSlot: "subtitle",
    cell: (row) => (
      <V2InvoiceNoCell
        invoice={{
          id: row.invoiceId,
          invoiceNo: row.invoiceNo,
          serialNo: row.serialNo,
        }}
        onOpen={() => onOpenInvoice(row.invoiceId)}
      />
    ),
  },
  {
    key: "itemCode",
    ...headerFilter(t(`${K}.itemCode`, "Mã hàng"), { showBlankOption: true }),
    size: 130,
    mobileSlot: "hidden",
    cell: (row) => text(row.itemCode),
  },
  {
    key: "description",
    ...headerFilter(t(`${K}.name`, "Diễn giải"), { showBlankOption: true }),
    size: 280,
    mobileSlot: "title",
    cell: (row) => text(row.description),
  },
  {
    key: "unit",
    ...headerFilter(t(`${K}.unit`, "ĐVT"), { showBlankOption: true }),
    size: 80,
    mobileSlot: "hidden",
    cell: (row) => text(row.unit),
  },
  numberColumn({
    key: "quantity",
    label: t(`${K}.quantity`, "SL"),
    tooltip: t(`${K}.quantityFull`, "Số lượng"),
    size: 90,
    summary: "qty",
    mobileSlot: "meta",
  }),
  numberColumn({
    key: "unitPrice",
    label: t(`${K}.unitPrice`, "Đơn giá"),
    size: 120,
    computed: "unitPrice",
  }),
  numberColumn({
    key: "discountAmount",
    label: t(`${K}.discount`, "CK (−)"),
    tooltip: t(`${K}.discountFull`, "Chiết khấu, số tiền được trừ"),
    size: 110,
    summary: "amount",
  }),
  numberColumn({
    key: "preVatAmount",
    label: t(`${K}.preVatAmount`, "Trước GTGT"),
    tooltip: t(`${K}.preVatAmountHint`, "Tiền trước thuế của dòng"),
    size: 130,
    summary: "amount",
  }),
  {
    key: "vatRate",
    ...headerFilter.qty(t(`${K}.vatRate`, "Thuế suất"), {
      showBlankOption: true,
      formatOptionLabel: (value) => `${Number(value)}%`,
    }),
    size: 100,
    align: TableColumnAlign.RIGHT,
    mobileSlot: "hidden",
    cell: (row) =>
      isInvoiceNoteLine(row)
        ? text(null)
        : struck(
            row,
            row.vatRateLabel ||
              formatInvoiceVatRate(toVatPercent(row.vatRate), t),
          ),
  },
  numberColumn({
    key: "vatAmount",
    label: t(`${K}.vatAmount`, "Thuế GTGT"),
    size: 120,
    computed: "vatAmount",
    summary: "amount",
  }),
  numberColumn({
    key: "totalAmount",
    label: t(`${K}.amount`, "Thành tiền"),
    tooltip: t(`${K}.amountHint`, "Tiền trước GTGT + thuế GTGT"),
    size: 130,
    computed: "totalAmount",
    summary: "amount",
    mobileSlot: "meta",
  }),
];
