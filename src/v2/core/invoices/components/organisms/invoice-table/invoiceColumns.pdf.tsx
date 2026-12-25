import { V2Badge, headerFilter, type V2Column } from "@/v2/shared/components";
import type {
  InvoicePdfStatus,
  InvoiceRow,
} from "../../../domain/invoice.types";
import { resolveInvoicePdfStatus } from "../../../domain/invoiceLookup.rule";
import type { InvoiceTranslateFn } from "./invoiceShape.columns";

const VARIANT = {
  AVAILABLE: "success",
  FAILED: "destructive",
  MISSING: "outline",
} as const;

export const getPdfStatusOptions = (
  t: InvoiceTranslateFn,
): { value: InvoicePdfStatus; label: string }[] => [
  { value: "AVAILABLE", label: t("v2.invoices.pdfStatus.available", "Đã có") },
  { value: "MISSING", label: t("v2.invoices.pdfStatus.missing", "Chưa có") },
  { value: "FAILED", label: t("v2.invoices.pdfStatus.failed", "Tải lỗi") },
];

/** Cột "PDF gốc": đã có file, chưa có, hay tải lỗi (rê chuột xem lý do lỗi). */
export const getPdfStatusColumn = (
  t: InvoiceTranslateFn,
): V2Column<InvoiceRow> => {
  const options = getPdfStatusOptions(t);
  return {
    key: "pdfStatus",
    ...headerFilter.select(
      t("v2.invoices.columns.pdfStatus", "PDF gốc"),
      options,
    ),
    size: 120,
    mobileSlot: "meta",
    cell: (row) => {
      const status = resolveInvoicePdfStatus(row);
      return (
        <V2Badge
          variant={VARIANT[status]}
          title={status === "FAILED" ? (row.pdfError ?? undefined) : undefined}
        >
          {options.find((option) => option.value === status)?.label}
        </V2Badge>
      );
    },
  };
};
