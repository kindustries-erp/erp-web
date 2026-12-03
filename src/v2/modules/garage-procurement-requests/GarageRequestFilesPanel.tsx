import * as React from "react";
import {
  AiAttachmentReaderPanel,
  AiLinesMergeModal,
  AiNewItemsModal,
} from "@/v2/core/ai-hub";
import type { ProcurementRequestPanelContext } from "@/v2/core/procurement";
import { V2AttachmentsPanel } from "@/v2/shared/components/organisms";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { GARAGE_ITEM_TYPES } from "./garageRequestAi.helper";
import { useGarageRequestFilesPanel } from "./GarageRequestFilesPanel.hook";

export interface GarageRequestFilesPanelProps {
  ctx: ProcurementRequestPanelContext;
}

/**
 * Cột phải drawer đề nghị mua garage: tệp cho AI đọc (khi được dùng AI và phiếu còn sửa được)
 * và tệp đã đính kèm của phiếu (mọi trạng thái, kể cả đã hủy/đóng).
 */
export function GarageRequestFilesPanel({ ctx }: GarageRequestFilesPanelProps) {
  const { t } = useV2Translation();
  const panel = useGarageRequestFilesPanel(ctx);
  const { reader } = panel;
  const itemTypeOptions = React.useMemo(
    () =>
      GARAGE_ITEM_TYPES.map((value) => ({
        value,
        label: t(`v2.garageProcurementRequests.itemType.${value}`, value),
      })),
    [t],
  );

  if (!ctx.documentId && !panel.canRead) return null;

  return (
    <>
      <AiAttachmentReaderPanel
        canRead={panel.canRead}
        canSave={panel.canSave}
        files={panel.local.files}
        savedSources={panel.savedSources}
        reader={reader}
        onAdd={panel.local.add}
        onRemove={panel.local.remove}
        onToggleSave={panel.toggleSave}
      >
        {ctx.documentId && (
          <V2AttachmentsPanel
            api={panel.filesApi}
            canEdit={panel.canUpdate}
            defaultCategory="HOA_DON"
            drawerZIndex={700}
          />
        )}
      </AiAttachmentReaderPanel>
      <AiLinesMergeModal
        open={reader.merge.open}
        onChoose={reader.merge.choose}
        onCancel={reader.merge.cancel}
      />
      <AiNewItemsModal
        open={reader.newItems.open}
        drafts={reader.newItems.drafts}
        itemTypeOptions={itemTypeOptions}
        creating={reader.newItems.creating}
        error={reader.newItems.error}
        onUpdate={reader.newItems.update}
        onConfirm={reader.newItems.confirm}
        onSkip={reader.newItems.skip}
        onCancel={reader.newItems.cancel}
      />
    </>
  );
}
