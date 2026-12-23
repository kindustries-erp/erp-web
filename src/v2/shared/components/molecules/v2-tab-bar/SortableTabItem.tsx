import * as React from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { cn } from "@/v2/shared/utils/cn";
import type { V2PopoverSide } from "@/v2/shared/types";
import { TabBarPillItem } from "./TabBarPillItem";
import { V2TabBarVariant, type V2TabItemData } from "./V2TabBar.type";

export interface SortableTabItemProps {
  tab: V2TabItemData;
  isActive: boolean;
  onSelect: (key: string) => void;
  onClose?: (key: string) => void;
  onContextMenu?: (key: string, event: React.MouseEvent) => void;
  compact?: boolean;
  tooltipSide?: V2PopoverSide | `${V2PopoverSide}`;
  forceActiveBg?: boolean;
}

export const SortableTabItem: React.FC<SortableTabItemProps> = ({
  tab,
  isActive,
  onSelect,
  onClose,
  onContextMenu,
  compact,
  tooltipSide,
  forceActiveBg,
}) => {
  const tabKey = (tab.id ?? tab.key) || "";
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: tabKey });

  const style: React.CSSProperties = {
    transform: transform
      ? CSS.Translate.toString({ ...transform, y: 0 })
      : undefined,
    transition,
    opacity: isDragging ? 1 : undefined,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={cn(
        "flex items-center shrink-0 touch-none",
        isDragging ? "relative z-30 cursor-grabbing" : "z-10",
      )}
    >
      <TabBarPillItem
        tab={tab}
        variant={V2TabBarVariant.HEADER}
        isActive={isActive}
        onSelect={onSelect}
        onClose={onClose}
        onContextMenu={onContextMenu}
        compact={compact}
        tooltipSide={tooltipSide}
        forceActiveBg={forceActiveBg}
      />
    </div>
  );
};

SortableTabItem.displayName = "SortableTabItem";
