import * as React from "react";
import { Download, ExternalLink } from "lucide-react";
import {
  DrawerSection,
  V2Badge,
  V2Button,
  V2DrawerInfoGrid,
  V2FileUpload,
  V2Text,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import "../../../locales/invoices.locale";
import {
  buildOriginalPdfLookupRows,
  ORIGINAL_PDF_STATUS_BADGE,
  originalPdfStatus,
} from "./invoiceOriginalPdf.rows";
import { InvoiceOriginalPdfFailInfo } from "./InvoiceOriginalPdfFailInfo";
import type { InvoiceOriginalPdfSectionProps } from "./InvoiceOriginalPdfSection.type";

const K = "v2.invoices.originalPdf";
const MAX_PDF_BYTES = 10 * 1024 * 1024;

/** Thanh "PDF gốc" đầu tab Tài liệu & PDF: trạng thái, lỗi, thông tin tra cứu, tải lại và tải lên tay. */
export const InvoiceOriginalPdfSection: React.FC<
  InvoiceOriginalPdfSectionProps
> = ({
  state,
  lookup,
  lookupLoading,
  canEdit,
  downloading,
  uploading,
  onDownload,
  onUpload,
  onUploadRejected,
}) => {
  const { t } = useV2Translation();
  const status = originalPdfStatus(state);
  const badge = ORIGINAL_PDF_STATUS_BADGE[status];
  const rows = buildOriginalPdfLookupRows(lookup, t);
  const busy = Boolean(downloading || uploading);
  // Cổng NCC chặn tải tự động: đưa ô tải lên lên trước nút tải lại.
  const manualFirst = status === "failed" && state.pdfFailKind === "manual";

  return (
    <DrawerSection
      className="mb-0"
      title={t(`${K}.title`, "PDF gốc")}
      titleExtra={
        <V2Badge variant={badge.variant}>
          {t(`${K}.status.${status}`, badge.fallback)}
        </V2Badge>
      }
    >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          {lookupLoading ? (
            <V2Text variant="body-sm" color="muted">
              {t(`${K}.lookupLoading`, "Đang đọc thông tin tra cứu...")}
            </V2Text>
          ) : (
            rows.length > 0 && <V2DrawerInfoGrid rows={rows} />
          )}
          {lookup?.lookupUrl && (
            <V2Button
              variant="ghost"
              size="sm"
              className="self-start"
              leftIcon={<ExternalLink className="h-3.5 w-3.5" />}
              onClick={() =>
                window.open(lookup.lookupUrl!, "_blank", "noopener,noreferrer")
              }
            >
              {t(`${K}.openPortal`, "Mở cổng tra cứu")}
            </V2Button>
          )}
          {status === "failed" && state.pdfError && (
            <V2Text variant="body-sm" color="destructive">
              {state.pdfError}
            </V2Text>
          )}
          {status === "failed" && <InvoiceOriginalPdfFailInfo state={state} />}
        </div>
        {canEdit && (
          <div
            className={cn(
              "flex shrink-0 gap-2",
              manualFirst
                ? "flex-col-reverse sm:flex-row-reverse"
                : "flex-col sm:flex-row sm:items-start",
            )}
            data-manual-first={manualFirst || undefined}
          >
            <V2Button
              variant="outline"
              className="min-h-11"
              isLoading={downloading}
              disabled={busy}
              leftIcon={<Download className="h-3.5 w-3.5" />}
              onClick={onDownload}
            >
              {status === "none" || status === "failed"
                ? t(`${K}.download`, "Tải PDF gốc")
                : t(`${K}.redownload`, "Tải lại PDF gốc")}
            </V2Button>
            <V2FileUpload
              compact
              accept={[".pdf", "application/pdf"]}
              maxSizeBytes={MAX_PDF_BYTES}
              maxFiles={1}
              disabled={busy}
              title={
                uploading
                  ? t(`${K}.uploading`, "Đang tải lên...")
                  : t(`${K}.upload`, "Tải lên PDF gốc")
              }
              hint={t(`${K}.uploadHint`, "PDF, tối đa 10 MB")}
              onFilesSelected={(accepted, rejected) => {
                if (rejected.length) onUploadRejected?.(rejected[0].reason);
                if (accepted[0]) onUpload?.(accepted[0]);
              }}
            />
          </div>
        )}
      </div>
    </DrawerSection>
  );
};
InvoiceOriginalPdfSection.displayName = "InvoiceOriginalPdfSection";
