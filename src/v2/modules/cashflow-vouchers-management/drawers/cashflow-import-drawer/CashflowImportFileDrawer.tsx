import * as React from "react";
import { V2FilePreviewPanel } from "@/v2/shared/components";
import { V2StandardDrawer } from "@/v2/shared/components/organisms/v2-standard-drawer";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";

export interface CashflowImportFileTarget {
  name: string;
  /** Tệp đang chọn ở máy, hoặc tải từ API với file của lần import cũ. */
  fetchBlob: () => Promise<Blob>;
  onDownload?: () => void;
}

/** Xem nội dung gốc của tệp sao kê (Excel hoặc CSV), chồng lên drawer import. */
export const CashflowImportFileDrawer: React.FC<{
  target: CashflowImportFileTarget | null;
  onClose: () => void;
}> = ({ target, onClose }) => {
  const { t } = useV2Translation();
  const file = React.useMemo(
    () => (target ? { name: target.name, fetchBlob: target.fetchBlob } : null),
    [target],
  );
  return (
    <V2StandardDrawer
      id="cashflow-import-file"
      open={!!target}
      mode="view"
      onClose={onClose}
      title={t("v2.cashflowManagement.import.fileTitle")}
      subtitle={target?.name}
      layout="1-column"
      size="lg"
      fillHeight
      baseZIndex={600}
      actions={[
        {
          label: t("v2.cashflowManagement.import.close"),
          onClick: onClose,
          variant: "outline",
        },
      ]}
    >
      <V2FilePreviewPanel
        file={file}
        onDownload={target?.onDownload}
        height="100%"
        className="min-h-[420px] flex-1"
      />
    </V2StandardDrawer>
  );
};
CashflowImportFileDrawer.displayName = "CashflowImportFileDrawer";
