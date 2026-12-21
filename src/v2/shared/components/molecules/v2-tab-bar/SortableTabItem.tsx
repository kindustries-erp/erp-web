import * as React from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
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
}

export const SortableTabItem: React.FC<SortableTabItemProps> = ({
  tab,
  isActive,
  onSelect,
  onClose,
  onContextMenu,
  compact,
  tooltipSide,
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
    opacity: isDragging ? 0.5 : undefined,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className="z-10 flex items-center shrink-0 touch-none"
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
      />
    </div>
  );
};

SortableTabItem.displayName = "SortableTabItem";
