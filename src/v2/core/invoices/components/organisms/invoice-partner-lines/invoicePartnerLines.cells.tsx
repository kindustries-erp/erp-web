import type * as React from "react";
import { V2Text, headerFilter, type V2Column } from "@/v2/shared/components";
import { TableColumnAlign } from "@/v2/shared/types/v2-table";
import { cn } from "@/v2/shared/utils/cn";
import type {
  InvoiceComputedField,
  InvoicePartnerLine,
} from "../../../domain/invoice.types";
import { isComputedField } from "../../../domain/rules/invoiceAmount.rule";
import { InvoiceComputedAmount } from "../../molecules/invoice-computed-amount";
import {
  formatInvoiceLineNumber,
  isInvoiceNoteLine,
} from "../invoice-items-section/invoiceItems.rule";

type NumberKey =
  | "quantity"
  | "unitPrice"
  | "discountAmount"
  | "preVatAmount"
  | "vatAmount"
  | "totalAmount";

export const text = (value: string | null) => (
  <V2Text as="span" variant="body-sm" truncate>
    {value || "—"}
  </V2Text>
);

/** Dòng của hóa đơn bị thay thế/hủy vẫn hiện số nhưng gạch ngang, không vào tổng. */
export const struck = (row: InvoicePartnerLine, value: React.ReactNode) => (
  <V2Text
    as="span"
    variant="body-sm"
    className={cn(
      "tabular-nums",
      !row.isCounted && "text-muted-fg line-through opacity-70",
    )}
  >
    {value}
  </V2Text>
);

interface NumberColumnInput {
  key: NumberKey;
  label: string;
  size: number;
  tooltip?: string;
  /** Trường có thể do hệ thống tự tính, cần cảnh báo */
  computed?: InvoiceComputedField;
  summary?: "amount" | "qty";
  mobileSlot?: V2Column<InvoicePartnerLine>["mobileSlot"];
}

export const numberColumn = ({
  key,
  label,
  size,
  tooltip,
  computed,
  summary,
  mobileSlot = "hidden",
}: NumberColumnInput): V2Column<InvoicePartnerLine> => ({
  key,
  ...headerFilter.qty(label),
  tooltip,
  size,
  align: TableColumnAlign.RIGHT,
  mobileSlot,
  cell: (row) => {
    if (isInvoiceNoteLine(row)) return text(null);
    const value = struck(row, formatInvoiceLineNumber(row[key]));
    return computed ? (
      <InvoiceComputedAmount
        value={value}
        field={computed}
        computed={isComputedField(row, computed)}
      />
    ) : (
      value
    );
  },
  summary: summary && {
    variant: summary,
    metricTitle: label,
    accessor: (row) => (row.isCounted ? (row[key] ?? 0) : 0),
  },
});
