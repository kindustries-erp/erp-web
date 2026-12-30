import * as React from "react";
import { FileSpreadsheet } from "lucide-react";
import { V2Button } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";

export interface InvoiceLinesExportButtonProps {
  /** Trạng thái job từ `useInvoiceLinesExport` */
  excel: { busy: boolean; progressLabel?: string; start: () => void };
  /** File lấy theo bộ lọc nào */
  hint: string;
}

/** Nút xuất Excel bảng kê HHDV, dùng chung cho trang và drawer đối tác. */
export const InvoiceLinesExportButton: React.FC<
  InvoiceLinesExportButtonProps
> = ({ excel, hint }) => {
  const { t } = useV2Translation();
  return (
    <V2Button
      type="button"
      variant="outline"
      size="sm"
      leftIcon={<FileSpreadsheet className="h-4 w-4" />}
      isLoading={excel.busy}
      loadingText={excel.progressLabel}
      title={hint}
      onClick={excel.start}
    >
      {t("v2.invoices.partnerLines.export.button", "Xuất Excel")}
    </V2Button>
  );
};
InvoiceLinesExportButton.displayName = "InvoiceLinesExportButton";
