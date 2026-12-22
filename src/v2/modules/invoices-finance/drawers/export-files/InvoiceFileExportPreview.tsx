import * as React from "react";
import {
  V2AlertBanner,
  V2AlertBannerTone,
  V2Text,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatNumber } from "@/v2/shared/utils/v2TableFormat";
import type { InvoiceFilesZipPreviewDto } from "../../api/dtos/invoiceSync.dto";
import { toMegabytes } from "./invoiceFileExport.helper";

const K = "v2.invoicesSync.exportFiles";

/** Số hóa đơn, số file và dung lượng trước khi tải; quá giới hạn hoặc không có file thì nói rõ. */
export const InvoiceFileExportPreview: React.FC<{
  preview?: InvoiceFilesZipPreviewDto;
  loading: boolean;
  error: string | null;
}> = ({ preview, loading, error }) => {
  const { t } = useV2Translation();
  if (loading)
    return (
      <V2Text variant="body-sm" color="muted">
        {t(`${K}.counting`, "Đang đếm hóa đơn...")}
      </V2Text>
    );
  if (error) return <V2AlertBanner>{error}</V2AlertBanner>;
  if (!preview) return null;
  if (preview.overLimit)
    return (
      <V2AlertBanner tone={V2AlertBannerTone.WARNING}>
        {t(`${K}.overLimit`, {
          defaultValue:
            "Có {{count}} hóa đơn, tối đa {{limit}} hóa đơn mỗi lần tải. Vui lòng chọn kỳ ngắn hơn.",
          count: formatNumber(preview.invoiceCount),
          limit: formatNumber(preview.limit),
        })}
      </V2AlertBanner>
    );
  if (!preview.fileCount)
    return (
      <V2AlertBanner tone={V2AlertBannerTone.WARNING}>
        {t(`${K}.noFiles`, "Không có hóa đơn nào có file thuộc loại đã chọn")}
      </V2AlertBanner>
    );
  return (
    <div className="flex flex-col gap-1">
      <V2Text variant="body-sm">
        {t(`${K}.summary`, {
          defaultValue:
            "{{count}} hóa đơn, {{withFiles}} có file ({{files}} file)",
          count: formatNumber(preview.invoiceCount),
          withFiles: formatNumber(preview.invoicesWithFiles),
          files: formatNumber(preview.fileCount),
        })}
      </V2Text>
      {preview.knownBytes > 0 && !preview.unknownSizeCount && (
        <V2Text variant="caption" color="muted">
          {t(`${K}.size`, {
            defaultValue: "Dung lượng tối đa khoảng {{size}} MB",
            size: toMegabytes(preview.knownBytes),
          })}
        </V2Text>
      )}
      <V2Text variant="caption" color="muted">
        {t(
          `${K}.report`,
          "File thiếu hoặc lỗi được ghi trong _FILE_LOI.txt của gói ZIP",
        )}
      </V2Text>
    </div>
  );
};
InvoiceFileExportPreview.displayName = "InvoiceFileExportPreview";
