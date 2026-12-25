import {
  V2TableText,
  V2Text,
  headerFilter,
  type V2Column,
} from "@/v2/shared/components";
import { TableColumnAlign } from "@/v2/shared/types/v2-table";
import type { InvoiceDirection, InvoiceRow } from "@/v2/core/invoices";
import { toVatPercent } from "../invoice-items-section/invoiceItems.rule";
import { VAT_RATE_OPTIONS } from "./invoiceColumns.constants";
import { defaultInvoiceT, formatInvoiceVatRate } from "./invoiceColumns.helper";
import type { BuildInvoiceColumnsOptions } from "./invoiceShape.columns";

export const getAuditInvoiceColumns = (
  direction: InvoiceDirection = "IN",
  options: BuildInvoiceColumnsOptions = {},
): V2Column<InvoiceRow>[] => {
  const t = options.t ?? defaultInvoiceT;

  return [
    {
      key: "vatRate",
      ...headerFilter.select(
        t("v2.invoices.columns.vatRate", "Thuế suất"),
        VAT_RATE_OPTIONS,
      ),
      size: 132,
      align: TableColumnAlign.RIGHT,
      mobileSlot: "hidden",
      cell: (row) => (
        <V2Text as="span" variant="body-sm">
          {formatInvoiceVatRate(toVatPercent(row.vatRate ?? null), t)}
        </V2Text>
      ),
    },
    ...(direction === "OUT"
      ? [
          {
            key: "settlementOrder",
            ...headerFilter(
              t("v2.invoices.columns.settlementOrder", "Lệnh thanh toán"),
            ),
            size: 184,
            mobileSlot: "hidden" as const,
            cell: (row: InvoiceRow) => (
              <V2Text as="span" variant="body-sm" truncate>
                {row.settlementOrder || "—"}
              </V2Text>
            ),
          },
          {
            key: "licensePlate",
            ...headerFilter(t("v2.invoices.columns.licensePlate", "Biển số")),
            size: 120,
            mobileSlot: "hidden" as const,
            cell: (row: InvoiceRow) => (
              <V2Text as="span" variant="body-sm" truncate>
                {row.licensePlate || "—"}
              </V2Text>
            ),
          },
        ]
      : []),
    {
      key: "note",
      ...headerFilter(t("v2.invoices.columns.note", "Ghi chú")),
      size: 200,
      mobileSlot: "hidden",
      cell: (row) => (
        <V2TableText text={row.note || row.notes || row.description || ""} />
      ),
    },
  ];
};
