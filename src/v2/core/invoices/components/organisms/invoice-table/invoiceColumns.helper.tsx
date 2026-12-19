import { V2Badge } from "@/v2/shared/components";
import type { InvoiceRow } from "@/v2/core/invoices";
import { PDF_SOURCE_OPTIONS } from "./invoiceColumns.constants";
import type { InvoiceTranslateFn } from "./invoiceShape.columns";

export const defaultInvoiceT: InvoiceTranslateFn = (_key, fallback) =>
  fallback ?? _key;

export const getTaxStatusOptions = (t: InvoiceTranslateFn) => [
  { value: "1", label: t("v2.invoices.status.new", "Hóa đơn mới") },
  {
    value: "2",
    label: t("v2.invoices.status.replacement", "Hóa đơn thay thế"),
  },
  {
    value: "3",
    label: t("v2.invoices.status.adjustment", "Hóa đơn điều chỉnh"),
  },
  { value: "4", label: t("v2.invoices.status.replaced", "Đã bị thay thế") },
  { value: "5", label: t("v2.invoices.status.adjusted", "Đã bị điều chỉnh") },
  { value: "6", label: t("v2.invoices.status.cancelled", "Đã hủy") },
];

export const getPostingOptions = (t: InvoiceTranslateFn) => [
  { value: "POSTED", label: t("v2.invoices.status.posted", "Đã hạch toán") },
  {
    value: "PENDING",
    label: t("v2.invoices.status.pendingPosting", "Chờ duyệt"),
  },
  {
    value: "UNPOSTED",
    label: t("v2.invoices.status.unposted", "Chưa hạch toán"),
  },
];

export const getPdfSourceOptions = (t: InvoiceTranslateFn) =>
  PDF_SOURCE_OPTIONS.map((opt) => ({
    value: opt.value,
    label:
      opt.value === "provider_original"
        ? t("v2.invoices.pdfSource.providerOriginal", opt.label)
        : opt.value === "manual_upload"
          ? t("v2.invoices.pdfSource.manualUpload", opt.label)
          : opt.value === "failed"
            ? t("v2.invoices.pdfSource.failed", opt.label)
            : opt.label,
  }));

export const formatInvoiceVatRate = (
  value: number | null | undefined,
  t: InvoiceTranslateFn,
) => {
  if (value === -1) return t("v2.invoices.status.kct", "KCT");
  if (value === -2) return t("v2.invoices.status.ktt", "KTT");
  return value == null ? "—" : `${value}%`;
};

export const PostingBadgeCell = (row: InvoiceRow, t: InvoiceTranslateFn) => {
  const isPosted = row.posting === "POSTED" || row.postingStatus === "POSTED";
  const isPending = !isPosted && row.postingStatus === "PENDING";
  return (
    <V2Badge
      variant={isPosted ? "success" : isPending ? "secondary" : "warning"}
    >
      {isPosted
        ? t("v2.invoices.status.posted", "Đã hạch toán")
        : isPending
          ? t("v2.invoices.status.pendingPosting", "Chờ duyệt")
          : t("v2.invoices.status.unposted", "Chưa hạch toán")}
    </V2Badge>
  );
};
