import * as React from "react";
import {
  V2AttachmentsPanel,
  V2AttachmentsVariant,
} from "@/v2/shared/components";
import { createV2OwnerFilesApi } from "@/v2/shared/files";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";

/**
 * Tab "Tài liệu": mục PDF gốc (module cấp, nếu có) rồi file đính kèm của hóa đơn
 * qua `/api/v2/invoices/:id/attachments`.
 */
export const InvoiceAttachmentsTab: React.FC<{
  api: ReturnType<typeof createV2OwnerFilesApi>;
  originalPdfSection?: React.ReactNode;
}> = ({ api, originalPdfSection }) => {
  const canEdit = useV2HasPermission({
    collection: V2ErpResource.INVOICES,
    action: V2ErpAction.UPDATE,
  });
  const panel = (
    <V2AttachmentsPanel
      api={api}
      canEdit={canEdit}
      defaultCategory="HOA_DON"
      variant={V2AttachmentsVariant.PREVIEW}
    />
  );
  if (!originalPdfSection) return panel;
  return (
    <div className="flex flex-col gap-4">
      {originalPdfSection}
      {panel}
    </div>
  );
};
