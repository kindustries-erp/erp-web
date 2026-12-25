import * as React from "react";
import { InvoiceSyncDrawer } from "@/v2/core/invoices";
import { V2DrawerRowList, V2Text } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { InvoiceSyncDirection } from "../../api/dtos/invoiceSync.dto";
import { useInvoiceSyncDrawerV2 } from "./InvoiceSyncDrawerV2.hook";
import { InvoiceXmlImportPanel } from "./InvoiceXmlImportPanel";
import {
  buildGdtResultRows,
  buildXmlResultRows,
} from "./invoiceSyncResult.rows";

export interface InvoiceSyncDrawerV2Props {
  open: boolean;
  onClose: () => void;
  /** Chiều theo tab đang xem (tab Tổng quan dùng IN) */
  initialDirection: InvoiceSyncDirection;
  canEdit: boolean;
  onOpenLogin: () => void;
}

/**
 * Drawer đồng bộ hóa đơn của invoices-finance: dùng drawer trình bày của core, gọi route V2
 * `einvoice-sync-finance` và hiện terminal của lượt đang theo dõi (kể cả lượt chạy nền).
 */
export const InvoiceSyncDrawerV2: React.FC<InvoiceSyncDrawerV2Props> = ({
  open,
  onClose,
  initialDirection,
  canEdit,
  onOpenLogin,
}) => {
  const { t } = useV2Translation();
  const s = useInvoiceSyncDrawerV2({ open, onClose, initialDirection });

  const progressLabels = {
    empty: t("v2.financeInvoiceSync.progress.empty", "Chưa có tiến trình"),
    running: t("v2.financeInvoiceSync.progress.running", "Đang đồng bộ"),
    done: t("v2.financeInvoiceSync.progress.done", "Hoàn tất"),
    error: t("v2.financeInvoiceSync.progress.error", "Có lỗi"),
    currentItem: t("v2.financeInvoiceSync.progress.currentItem", "Đang xử lý"),
  };

  return (
    <InvoiceSyncDrawer
      open={open}
      onClose={s.handleClose}
      confirmOnClose={s.confirmOnClose}
      runNotice={
        s.runNotice ? (
          <V2Text variant="body-sm" color="muted">
            {s.runNotice}
          </V2Text>
        ) : undefined
      }
      direction={s.direction}
      onDirectionChange={s.setDirection}
      method={s.method}
      onMethodChange={s.setMethod}
      period={s.period}
      canEditInvoice={canEdit}
      noCredential={s.noCredential}
      syncing={s.busy}
      onOpenLogin={onOpenLogin}
      onSync={s.gdt.handleSync}
      progress={s.progress}
      gdtResult={
        s.gdt.result ? (
          <V2DrawerRowList rows={buildGdtResultRows(s.gdt.result, t)} />
        ) : undefined
      }
      xmlPanel={
        <InvoiceXmlImportPanel
          step={s.xml.step}
          files={s.xml.files}
          onAdd={s.xml.addFiles}
          onRemove={s.xml.removeFile}
          canEdit={canEdit}
          progress={s.progress}
          progressLabels={progressLabels}
          resultRows={s.xml.result ? buildXmlResultRows(s.xml.result, t) : null}
        />
      }
      actions={s.actions}
    />
  );
};
InvoiceSyncDrawerV2.displayName = "InvoiceSyncDrawerV2";
