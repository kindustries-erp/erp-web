import type * as React from "react";
import { V2Text, type V2DrawerLinesLayout } from "@/v2/shared/components";
import type { InvoiceLineItem } from "../../../domain/invoice.types";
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

/** Ô số: dòng ghi chú hiện "—" thay cho 0. */
const numeric =
  (pick: (item: InvoiceLineItem) => number | null) =>
  (item: InvoiceLineItem) =>
    isInvoiceNoteLine(item) ? "—" : formatInvoiceLineNumber(pick(item));

export const INVOICE_ITEM_COLUMNS: InvoiceItemColumn[] = [
  {
    id: "index",
    headerKey: "v2.table.indexHeader",
    fallback: "#",
    layout: { width: 40, align: "center" },
    render: (_item, index) => index + 1,
  },
  {
    id: "name",
    headerKey: `${K}.name`,
    fallback: "Tên hàng",
    layout: { grow: true, minWidth: 200, wrap: true },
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
    layout: { width: 68, align: "center" },
    render: (item) => item.unit || "—",
  },
  {
    id: "quantity",
    headerKey: `${K}.quantity`,
    titleKey: `${K}.quantityFull`,
    fallback: "SL",
    layout: { width: 64, align: "right" },
    render: numeric((item) => item.quantity),
  },
  {
    id: "unitPrice",
    headerKey: `${K}.unitPrice`,
    fallback: "Đơn giá",
    layout: { width: 108, align: "right" },
    render: numeric((item) => item.unitPrice),
  },
  {
    id: "discount",
    headerKey: `${K}.discount`,
    fallback: "Chiết khấu",
    layout: { width: 104, align: "right" },
    render: numeric((item) => item.discountAmount),
  },
  {
    id: "amount",
    headerKey: `${K}.amount`,
    titleKey: `${K}.amountHint`,
    fallback: "Thành tiền",
    layout: { width: 116, align: "right" },
    render: numeric((item) => item.preVatAmount),
  },
  {
    id: "vatRate",
    headerKey: `${K}.vatRate`,
    fallback: "Thuế suất",
    layout: { width: 76, align: "right" },
    render: (item, _index, t) =>
      isInvoiceNoteLine(item)
        ? "—"
        : formatInvoiceVatRate(toVatPercent(item.vatRate), t),
  },
];
