import * as React from "react";
import {
  formatSignedAmount,
  type InvoiceMatchInvoice,
} from "@/v2/core/invoices";
import { V2Button, V2Text } from "@/v2/shared/components";
import { openInvoiceDocument } from "../panels/openInvoiceDocument";
import { formatMatchDate, matchInvoiceNo } from "./invoiceMatch.rule";

/** Số, ngày, đối tác và số tiền của một hóa đơn trong màn ghép; bấm số để mở hóa đơn. */
export const InvoiceMatchInvoiceInfo: React.FC<{
  invoice: InvoiceMatchInvoice;
  /** Hóa đơn điều chỉnh hiện dấu cộng khi tăng */
  signed?: boolean;
  children?: React.ReactNode;
}> = ({ invoice, signed = false, children }) => (
  <div className="flex min-w-0 flex-col gap-0.5">
    <div className="flex min-w-0 items-baseline justify-between gap-2">
      <V2Button
        type="button"
        variant="ghost"
        size="xs"
        className="h-auto min-w-0 truncate p-0 font-semibold text-primary hover:bg-transparent hover:underline"
        onClick={() => openInvoiceDocument(invoice.id)}
      >
        {matchInvoiceNo(invoice)}
      </V2Button>
      <V2Text
        as="span"
        variant="body-sm"
        weight="medium"
        className="shrink-0 tabular-nums"
      >
        {signed
          ? formatSignedAmount(invoice.totalAmount)
          : invoice.totalAmount.toLocaleString("vi-VN")}{" "}
        ₫
      </V2Text>
    </div>
    <V2Text as="span" variant="caption" color="muted" truncate>
      {[formatMatchDate(invoice.invoiceDate), invoice.partnerName]
        .filter(Boolean)
        .join(" · ")}
    </V2Text>
    {children}
  </div>
);
InvoiceMatchInvoiceInfo.displayName = "InvoiceMatchInvoiceInfo";
