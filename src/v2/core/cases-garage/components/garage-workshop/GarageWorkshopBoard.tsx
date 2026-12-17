import * as React from "react";
import {
  V2KanbanBoard,
  type V2KanbanDropEvent,
  type V2KanbanLaneData,
} from "@/v2/shared/components/organisms/v2-kanban-board";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  WORKSHOP_STATUSES,
  allowedStatuses,
  entriesOfStatus,
  workshopEntryId,
  type WorkshopBoardEntry,
  type WorkshopCaseStatus,
  type WorkshopCaseView,
  type WorkshopReceptionView,
} from "../../workshop";
import { GarageWorkshopEntryCard } from "./GarageWorkshopEntryCard";

export interface GarageWorkshopBoardProps<C extends WorkshopCaseView> {
  items: C[];
  /** Phiếu tiếp nhận chưa có phiếu dịch vụ: thẻ ở cột Tiếp nhận, không kéo được. */
  receptions?: WorkshopReceptionView[];
  now: Date;
  /** Quyền đổi status cha (`garage:update`): không có thì khóa kéo thả. */
  canMoveStatus: boolean;
  onMoveStatus?: (item: C, status: WorkshopCaseStatus) => void;
  /** Thả vào cột không hợp lệ theo bảng chuyển (xe ERP): thẻ giữ nguyên, trang báo lý do. */
  onInvalidMove?: (item: C, status: WorkshopCaseStatus) => void;
  onOpen: (item: C) => void;
  onOpenReception?: (item: WorkshopReceptionView) => void;
}

const NO_RECEPTIONS: WorkshopReceptionView[] = [];

/**
 * Board desktop: 5 cột status v2, trong cột xếp theo status nhỏ; kéo thẻ sang cột khác để đổi status cha.
 * Cột Tiếp nhận có thêm phiếu tiếp nhận đang chờ báo giá (chỉ bấm để mở, không kéo).
 */
export function GarageWorkshopBoard<C extends WorkshopCaseView>({
  items,
  receptions = NO_RECEPTIONS,
  now,
  canMoveStatus,
  onMoveStatus,
  onInvalidMove,
  onOpen,
  onOpenReception,
}: GarageWorkshopBoardProps<C>) {
  const { t } = useV2Translation();

  const lanes = React.useMemo<V2KanbanLaneData<WorkshopBoardEntry<C>>[]>(
    () =>
      WORKSHOP_STATUSES.map((s) => {
        const laneItems = entriesOfStatus(items, receptions, s.key);
        return {
          id: s.key,
          title: t(s.labelKey, s.defaultLabel),
          badgeCount: laneItems.length,
          accentColor: s.accentColor,
          accentClassName: s.accentClassName,
          items: laneItems,
        };
      }),
    [items, receptions, t],
  );

  const handleDrop = (event: V2KanbanDropEvent<WorkshopBoardEntry<C>>) => {
    if (event.sourceLaneId === event.targetLaneId) return;
    if (event.item.kind !== "case") return;
    const item = event.item.item;
    const target = event.targetLaneId as WorkshopCaseStatus;
    if (!allowedStatuses(item, canMoveStatus).has(target)) {
      onInvalidMove?.(item, target);
      return;
    }
    onMoveStatus?.(item, target);
  };

  return (
    <V2KanbanBoard<WorkshopBoardEntry<C>>
      id="garage-workshop-board"
      lanes={lanes}
      getItemId={workshopEntryId}
      isDragDisabled={!canMoveStatus}
      isItemDragDisabled={(entry) => entry.kind === "reception"}
      onCardDrop={handleDrop}
      emptyLaneMessage={t("v2.garageCases.workshop.emptyLane", "Không có xe")}
      renderCard={(entry, _laneId, isOverlay) => (
        <GarageWorkshopEntryCard
          entry={entry}
          now={now}
          isOverlay={isOverlay}
          onOpen={onOpen}
          onOpenReception={onOpenReception}
        />
      )}
    />
  );
}
