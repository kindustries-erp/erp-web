import type {
  WorkshopBoardEntry,
  WorkshopCaseView,
  WorkshopReceptionView,
} from "../../workshop";
import { GarageWorkshopCard } from "./GarageWorkshopCard";
import { GarageWorkshopReceptionCard } from "./GarageWorkshopReceptionCard";

export interface GarageWorkshopEntryCardProps<C extends WorkshopCaseView> {
  entry: WorkshopBoardEntry<C>;
  now: Date;
  onOpen: (item: C) => void;
  onOpenReception?: (item: WorkshopReceptionView) => void;
  isOverlay?: boolean;
}

/** Thẻ của board/danh sách xưởng: xe dùng `GarageWorkshopCard`, phiếu tiếp nhận dùng `GarageWorkshopReceptionCard`. */
export function GarageWorkshopEntryCard<C extends WorkshopCaseView>({
  entry,
  now,
  onOpen,
  onOpenReception,
  isOverlay,
}: GarageWorkshopEntryCardProps<C>) {
  if (entry.kind === "reception") {
    return (
      <GarageWorkshopReceptionCard
        item={entry.item}
        now={now}
        onOpen={onOpenReception}
      />
    );
  }
  const item = entry.item;
  return (
    <GarageWorkshopCard
      item={item}
      now={now}
      isOverlay={isOverlay}
      onOpen={() => onOpen(item)}
    />
  );
}
