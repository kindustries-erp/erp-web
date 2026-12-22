import * as React from "react";
import {
  V2DrawerRowList,
  V2PendingFilesField,
  V2SyncProgress,
  type DrawerRowConfig,
  type V2SyncProgressLabels,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { XML_IMPORT_ACCEPT } from "./useInvoiceXmlImport";
import type { InvoiceSyncProgressModel } from "./invoiceSyncTerminal.helper";
import type { InvoiceXmlStep } from "./invoiceSyncDrawerV2.type";

export interface InvoiceXmlImportPanelProps {
  step: InvoiceXmlStep;
  files: File[];
  onAdd: (files: File[]) => void;
  onRemove: (index: number) => void;
  canEdit: boolean;
  progress: InvoiceSyncProgressModel;
  progressLabels: V2SyncProgressLabels;
  resultRows: DrawerRowConfig[] | null;
}

/** Cột trái của nguồn "Tải file lên": chọn tệp, terminal của lượt nhập và tổng kết */
export const InvoiceXmlImportPanel: React.FC<InvoiceXmlImportPanelProps> = ({
  step,
  files,
  onAdd,
  onRemove,
  canEdit,
  progress,
  progressLabels,
  resultRows,
}) => {
  const { t } = useV2Translation();
  const showTerminal = progress.status !== "idle";

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      {step === "select" && (
        <V2PendingFilesField
          files={files}
          onAdd={onAdd}
          onRemove={onRemove}
          accept={XML_IMPORT_ACCEPT}
          disabled={!canEdit}
          label={t(
            "v2.invoicesSync.xml.uploadTitle",
            "Kéo thả file XML, ZIP hoặc PDF vào đây hoặc bấm để chọn",
          )}
          hint={t(
            "v2.invoicesSync.xml.uploadHint",
            "PDF cùng tên với XML sẽ được ghép vào hóa đơn",
          )}
        />
      )}
      {resultRows && <V2DrawerRowList rows={resultRows} />}
      {showTerminal && (
        <V2SyncProgress
          status={progress.status}
          progress={progress.progress}
          currentItem={progress.currentItem}
          logs={progress.logs}
          labels={progressLabels}
          terminal
          fillHeight
        />
      )}
    </div>
  );
};
InvoiceXmlImportPanel.displayName = "InvoiceXmlImportPanel";
