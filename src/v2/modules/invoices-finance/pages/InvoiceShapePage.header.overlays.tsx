import * as React from "react";
import type { InvoiceDirection } from "@/v2/core/invoices";
import { InvoiceMatchDrawer } from "../drawers/adjustment-match/InvoiceMatchDrawer";
import { InvoiceExportExcelDrawer } from "../drawers/export-excel/InvoiceExportExcelDrawer";
import { InvoiceFileExportDrawer } from "../drawers/export-files/InvoiceFileExportDrawer";
import {
  InvoiceReconcileDrawer,
  type InvoiceReconcileSource,
} from "../drawers/invoice-reconcile";
import { InvoiceSyncDrawerV2 } from "../drawers/invoice-sync/InvoiceSyncDrawerV2";
import { InvoiceOriginalPdfSyncDrawer } from "../drawers/original-pdf/InvoiceOriginalPdfSyncDrawer";
import { GdtPortalAuthDrawerV2 } from "../drawers/portal-auth/GdtPortalAuthDrawerV2";
import type { InvoiceHeaderOverlaysState } from "./useInvoiceHeaderOverlays";

export interface InvoiceHeaderOverlaysProps {
  header: InvoiceHeaderOverlaysState;
  canUpdate: boolean;
  selectedIds: string[];
  selectedDirection: InvoiceDirection;
  /** Nguồn dòng tiền người dùng được xem. */
  reconcileSources: InvoiceReconcileSource[];
}

/** Drawer của nút hành động header: đồng bộ, đăng nhập Cổng, PDF gốc NCC, ghép điều chỉnh, xuất Excel, xuất PDF/XML */
export const InvoiceHeaderOverlays: React.FC<InvoiceHeaderOverlaysProps> = ({
  header,
  canUpdate,
  selectedIds,
  selectedDirection,
  reconcileSources,
}) => {
  const { active, close, direction } = header;
  return (
    <>
      {canUpdate && (
        <>
          <InvoiceSyncDrawerV2
            open={active === "sync"}
            onClose={close}
            initialDirection={direction}
            canEdit={canUpdate}
            onOpenLogin={header.openLogin}
          />
          <InvoiceOriginalPdfSyncDrawer
            open={active === "originalPdf"}
            onClose={close}
            initialDirection={direction}
          />
          <GdtPortalAuthDrawerV2
            open={header.loginOpen}
            onClose={header.closeLogin}
          />
          {active === "matchAdjustments" && (
            <InvoiceMatchDrawer onClose={close} scope={{ direction }} />
          )}
        </>
      )}
      {active === "reconcile" && (
        <InvoiceReconcileDrawer sources={reconcileSources} onClose={close} />
      )}
      {active === "exportExcel" && (
        <InvoiceExportExcelDrawer
          onClose={close}
          baseQuery={{ direction, search: header.search || undefined }}
        />
      )}
      {active === "exportFiles" && (
        <InvoiceFileExportDrawer
          onClose={close}
          direction={selectedIds.length > 0 ? selectedDirection : direction}
          selectedIds={selectedIds}
        />
      )}
    </>
  );
};
InvoiceHeaderOverlays.displayName = "InvoiceHeaderOverlays";
