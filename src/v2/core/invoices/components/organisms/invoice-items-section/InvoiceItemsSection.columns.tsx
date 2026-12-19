import type * as React from "react";
import { V2Text, type V2DrawerLinesLayout } from "@/v2/shared/components";
import {
  isComputedField,
  toSignedLineAmounts,
  type InvoiceLineAmounts,
} from "../../../domain/rules/invoiceAmount.rule";
import type {
  InvoiceComputedField,
  InvoiceLineItem,
} from "../../../domain/invoice.types";
import { InvoiceComputedAmount } from "../../molecules/invoice-computed-amount";
import { formatInvoiceVatRate } from "../invoice-table/invoiceColumns.helper";
import type { InvoiceTranslateFn } from "../invoice-table/invoiceShape.columns";
import {
  formatInvoiceLineNumber,
  isInvoiceNoteLine,
  toVatPercent,
} from "./invoiceItems.rule";

const K = "v2.invoices.items";

export interface InvoiceItemColumn {
  id: string;
  headerKey: string;
  fallback: string;
  titleKey?: string;
  layout: V2DrawerLinesLayout;
  render: (
    item: InvoiceLineItem,
    index: number,
    t: InvoiceTranslateFn,
  ) => React.ReactNode;
}

/** Ô số: dòng ghi chú hiện "—" thay cho 0; số tự tính kèm cảnh báo. */
const numeric =
  (
    pick: (item: InvoiceLineItem) => number | null,
    field?: InvoiceComputedField,
  ) =>
  (item: InvoiceLineItem) => {
    if (isInvoiceNoteLine(item)) return "—";
    const value = formatInvoiceLineNumber(pick(item));
    if (!field) return value;
    return (
      <InvoiceComputedAmount
        value={value}
        field={field}
        computed={isComputedField(item, field)}
      />
    );
  };

const amount = (key: keyof InvoiceLineAmounts, field?: InvoiceComputedField) =>
  numeric((item) => toSignedLineAmounts(item)[key], field);

export const INVOICE_ITEM_COLUMNS: InvoiceItemColumn[] = [
  {
    id: "index",
    headerKey: "v2.table.indexHeader",
    fallback: "#",
    layout: { width: 32, align: "center" },
    render: (_item, index) => index + 1,
  },
  {
    id: "name",
    headerKey: `${K}.name`,
    fallback: "Diễn giải",
    layout: { grow: true, minWidth: 180, wrap: true },
    render: (item) => (
      <>
        <V2Text as="div" variant="body-sm">
          {item.description || "—"}
        </V2Text>
        {item.itemCode && (
          <V2Text as="div" variant="caption" className="text-muted-fg">
            {item.itemCode}
          </V2Text>
        )}
      </>
    ),
  },
  {
    id: "unit",
    headerKey: `${K}.unit`,
    fallback: "ĐVT",
    layout: { width: 52, align: "center" },
    render: (item) => item.unit || "—",
  },
  {
    id: "quantity",
    headerKey: `${K}.quantity`,
    titleKey: `${K}.quantityFull`,
    fallback: "SL",
    layout: { width: 44, align: "right" },
    render: numeric((item) => item.quantity),
  },
  {
    id: "unitPrice",
    headerKey: `${K}.unitPrice`,
    fallback: "Đơn giá",
    layout: { width: 92, align: "right" },
    render: numeric((item) => item.unitPrice, "unitPrice"),
  },
  {
    id: "discount",
    headerKey: `${K}.discount`,
    titleKey: `${K}.discountFull`,
    fallback: "CK (−)",
    layout: { width: 80, align: "right" },
    render: numeric((item) => item.discountAmount),
  },
  {
    id: "vatRate",
    headerKey: `${K}.vatRate`,
    fallback: "Thuế suất",
    layout: { width: 74, align: "right" },
    render: (item, _index, t) =>
      isInvoiceNoteLine(item)
        ? "—"
        : item.vatRateLabel ||
          formatInvoiceVatRate(toVatPercent(item.vatRate), t),
  },
  {
    id: "vatAmount",
    headerKey: `${K}.vatAmount`,
    fallback: "Thuế GTGT",
    layout: { width: 94, align: "right" },
    render: amount("vatAmount", "vatAmount"),
  },
  {
    id: "preVatAmount",
    headerKey: `${K}.preVatAmount`,
    titleKey: `${K}.preVatAmountHint`,
    fallback: "Trước GTGT",
    layout: { width: 94, align: "right" },
    render: amount("preVatAmount"),
  },
  {
    id: "totalAmount",
    headerKey: `${K}.amount`,
    titleKey: `${K}.amountHint`,
    fallback: "Thành tiền",
    layout: { width: 100, align: "right" },
    render: amount("totalAmount", "totalAmount"),
  },
];
