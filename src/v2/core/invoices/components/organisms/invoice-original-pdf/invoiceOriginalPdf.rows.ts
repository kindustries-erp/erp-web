import type { DrawerRowConfig } from "@/v2/shared/components";
import type { V2BadgeVariantType } from "@/v2/shared/components/atoms/v2-badge/V2Badge.type";
import type { InvoiceRow } from "../../../domain/invoice.types";
import type {
  InvoiceOriginalPdfLookup,
  InvoiceOriginalPdfState,
} from "./InvoiceOriginalPdfSection.type";

type Translate = (key: string, fallback: string) => string;

const K = "v2.invoices.originalPdf";

export type InvoiceOriginalPdfStatus =
  | "provider_original"
  | "manual_upload"
  | "failed"
  | "attached"
  | "none";

export const ORIGINAL_PDF_STATUS_BADGE: Record<
  InvoiceOriginalPdfStatus,
  { variant: V2BadgeVariantType; fallback: string }
> = {
  provider_original: { variant: "success", fallback: "PDF gốc NCC" },
  manual_upload: { variant: "secondary", fallback: "Tải lên thủ công" },
  attached: { variant: "outline", fallback: "Đã có PDF" },
  failed: { variant: "destructive", fallback: "Tải lỗi" },
  none: { variant: "warning", fallback: "Chưa có PDF gốc" },
};

/** Trạng thái hiển thị: có file nhưng không rõ nguồn (XML nhập kèm, hệ cũ) là `attached`. */
export function originalPdfStatus(
  state: InvoiceOriginalPdfState,
): InvoiceOriginalPdfStatus {
  if (state.pdfSource === "provider_original" && state.pdfFileKey)
    return "provider_original";
  if (state.pdfSource === "manual_upload" && state.pdfFileKey)
    return "manual_upload";
  if (state.pdfFileKey) return "attached";
  if (state.pdfSource === "failed") return "failed";
  return "none";
}

/** Trạng thái theo dòng hóa đơn, chưa cần đọc tra cứu. API báo có file thì không ghi là chưa có. */
export function invoicePdfStatusOf(
  invoice: Pick<InvoiceRow, "pdfSource" | "pdfFileKey" | "pdfStatus">,
): InvoiceOriginalPdfStatus {
  const status = originalPdfStatus(invoice);
  const missing = status === "none" || status === "failed";
  return missing && invoice.pdfStatus === "AVAILABLE" ? "attached" : status;
}

/** Dòng thông tin tra cứu: NCC, mã cơ quan thuế cấp, mã tra cứu và gợi ý đọc từ XML. */
export function buildOriginalPdfLookupRows(
  lookup: InvoiceOriginalPdfLookup | null | undefined,
  t: Translate,
): DrawerRowConfig[] {
  if (!lookup) return [];
  const rows: DrawerRowConfig[] = [
    {
      key: "provider",
      label: t(`${K}.provider`, "Nhà cung cấp HĐĐT"),
      value: lookup.providerName || lookup.providerCode,
    },
  ];
  if (lookup.msttcgp)
    rows.push({
      key: "msttcgp",
      label: t(`${K}.msttcgp`, "MST tổ chức cung cấp"),
      value: lookup.msttcgp,
      copyable: true,
    });
  if (lookup.lookupCode)
    rows.push({
      key: "lookupCode",
      label: t(`${K}.lookupCode`, "Mã tra cứu"),
      value: lookup.lookupCode,
      copyable: true,
    });
  lookup.hints
    .filter((h) => h.value && h.value !== lookup.lookupCode)
    .forEach((h, i) =>
      rows.push({
        key: `hint-${i}`,
        label: h.label,
        value: h.value,
        copyable: true,
      }),
    );
  return rows;
}
