import {
  V2Badge,
  V2TableText,
  V2Text,
  headerFilter,
  type V2Column,
} from "@/v2/shared/components";
import { TableColumnAlign } from "@/v2/shared/types/v2-table";
import type { InvoiceDirection, InvoiceRow } from "@/v2/core/invoices";
import { VAT_RATE_OPTIONS } from "./invoiceColumns.constants";
import {
  defaultInvoiceT,
  formatInvoiceVatRate,
  getPdfSourceOptions,
  invoiceMoneyCell,
} from "./invoiceColumns.helper";
import type { BuildInvoiceColumnsOptions } from "./invoiceShape.columns";

export const getAuditInvoiceColumns = (
  direction: InvoiceDirection = "IN",
  options: BuildInvoiceColumnsOptions = {},
): V2Column<InvoiceRow>[] => {
  const t = options.t ?? defaultInvoiceT;
  const pdfSourceOptions = getPdfSourceOptions(t);

  return [
    {
      key: "vatRate",
      ...headerFilter.select(
        t("v2.invoices.columns.vatRate", "Thuế suất"),
        VAT_RATE_OPTIONS,
      ),
      size: 110,
      align: TableColumnAlign.RIGHT,
      mobileSlot: "hidden",
      cell: (row) => (
        <V2Text as="span" variant="body-sm">
          {formatInvoiceVatRate(row.vatRate, t)}
        </V2Text>
      ),
    },
    {
      key: "discountAmount",
      ...headerFilter.amount(
        t("v2.invoices.columns.discountAmount", "Chiết khấu"),
      ),
      size: 140,
      align: TableColumnAlign.RIGHT,
      mobileSlot: "hidden",
      cell: (row) => invoiceMoneyCell(row.discountAmount),
      summary: {
        variant: "amount",
        metricTitle: t("v2.invoices.columns.discountAmount", "Chiết khấu"),
      },
    },
    ...(direction === "OUT"
      ? [
          {
            key: "settlementOrder",
            ...headerFilter(
              t("v2.invoices.columns.settlementOrder", "Lệnh thanh toán"),
            ),
            size: 160,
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
            size: 130,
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
      key: "netOffAmount",
      ...headerFilter.amount(
        t("v2.invoices.columns.netOffAmount", "Đã cấn trừ"),
      ),
      size: 150,
      align: TableColumnAlign.RIGHT,
      mobileSlot: "meta",
      accessor: (r) => r.netOffAmount ?? r.paid,
      cell: (row) => invoiceMoneyCell(row.netOffAmount ?? row.paid),
      summary: {
        variant: "amount",
        metricTitle: t("v2.invoices.columns.netOffAmount", "Đã cấn trừ"),
      },
    },
    {
      key: "remainingAmount",
      ...headerFilter.amount(
        t("v2.invoices.columns.remainingAmount", "Còn lại"),
      ),
      size: 150,
      align: TableColumnAlign.RIGHT,
      mobileSlot: "meta",
      accessor: (r) =>
        r.remainingAmount ??
        (r.totalAmount ?? r.total) - (r.netOffAmount ?? r.paid),
      cell: (row) =>
        invoiceMoneyCell(
          row.remainingAmount ??
            (row.totalAmount ?? row.total) - (row.netOffAmount ?? row.paid),
        ),
      summary: {
        variant: "amount",
        metricTitle: t("v2.invoices.columns.remainingAmount", "Còn lại"),
      },
    },
    {
      key: "pdfSource",
      ...headerFilter.select(
        t("v2.invoices.columns.pdfSource", "PDF gốc"),
        pdfSourceOptions,
      ),
      size: 160,
      mobileSlot: "hidden",
      cell: (row) => {
        if (!row.pdfSource) {
          return (
            <V2Text as="span" variant="body-sm" color="muted">
              —
            </V2Text>
          );
        }
        const opt = pdfSourceOptions.find((o) => o.value === row.pdfSource);
        const variant =
          row.pdfSource === "failed"
            ? "destructive"
            : row.pdfSource === "provider_original"
              ? "success"
              : "outline";
        return (
          <V2Badge variant={variant} title={row.pdfError ?? undefined}>
            {opt?.label ?? row.pdfSource}
          </V2Badge>
        );
      },
    },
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
