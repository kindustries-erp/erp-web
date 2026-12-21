import * as React from "react";
import { Download, ExternalLink } from "lucide-react";
import {
  DrawerSection,
  V2Badge,
  V2Button,
  V2DrawerRowList,
  V2FileUpload,
  V2Text,
} from "@/v2/shared/components";
import type { V2BadgeVariantType } from "@/v2/shared/components/atoms/v2-badge/V2Badge.type";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import "../../../locales/invoices.locale";
import {
  buildOriginalPdfLookupRows,
  originalPdfStatus,
  type InvoiceOriginalPdfStatus,
} from "./invoiceOriginalPdf.rows";
import { InvoiceOriginalPdfFailInfo } from "./InvoiceOriginalPdfFailInfo";
import type { InvoiceOriginalPdfSectionProps } from "./InvoiceOriginalPdfSection.type";

const K = "v2.invoices.originalPdf";
const MAX_PDF_BYTES = 10 * 1024 * 1024;

const STATUS: Record<
  InvoiceOriginalPdfStatus,
  { variant: V2BadgeVariantType; fallback: string }
> = {
  provider_original: { variant: "success", fallback: "PDF gốc NCC" },
  manual_upload: { variant: "secondary", fallback: "Tải lên thủ công" },
  attached: { variant: "outline", fallback: "Đã có PDF" },
  failed: { variant: "destructive", fallback: "Tải lỗi" },
  none: { variant: "warning", fallback: "Chưa có PDF gốc" },
};

/** Mục "PDF gốc" trong tab Tài liệu: trạng thái, lỗi, thông tin tra cứu, tải lại và tải lên tay. */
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
  const badge = STATUS[status];
  const rows = buildOriginalPdfLookupRows(lookup, t);
  const busy = Boolean(downloading || uploading);
  // Cổng NCC chặn tải tự động: đưa ô tải lên lên trước nút tải lại.
  const manualFirst = status === "failed" && state.pdfFailKind === "manual";

  return (
    <DrawerSection title={t(`${K}.title`, "PDF gốc")}>
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <V2Badge variant={badge.variant}>
            {t(`${K}.status.${status}`, badge.fallback)}
          </V2Badge>
          {lookup?.lookupUrl && (
            <V2Button
              variant="ghost"
              size="sm"
              leftIcon={<ExternalLink className="h-3.5 w-3.5" />}
              onClick={() =>
                window.open(lookup.lookupUrl!, "_blank", "noopener,noreferrer")
              }
            >
              {t(`${K}.openPortal`, "Mở cổng tra cứu")}
            </V2Button>
          )}
        </div>
        {status === "failed" && state.pdfError && (
          <V2Text variant="body-sm" color="destructive">
            {state.pdfError}
          </V2Text>
        )}
        {status === "failed" && <InvoiceOriginalPdfFailInfo state={state} />}
        {lookupLoading ? (
          <V2Text variant="body-sm" color="muted">
            {t(`${K}.lookupLoading`, "Đang đọc thông tin tra cứu...")}
          </V2Text>
        ) : (
          rows.length > 0 && <V2DrawerRowList rows={rows} />
        )}
        {canEdit && (
          <div
            className={
              manualFirst
                ? "flex flex-col-reverse gap-2"
                : "flex flex-col gap-2"
            }
            data-manual-first={manualFirst || undefined}
          >
            <V2Button
              variant="outline"
              size="sm"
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
              accept={[".pdf", "application/pdf"]}
              maxSizeBytes={MAX_PDF_BYTES}
              maxFiles={1}
              disabled={busy}
              title={
                uploading
                  ? t(`${K}.uploading`, "Đang tải lên...")
                  : t(`${K}.upload`, "Tải lên PDF tải từ cổng NCC")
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
