import * as React from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { V2PopoverSide } from "@/v2/shared/types";
import { V2TabItem } from "../v2-tab-item";
import type { V2TabItemData } from "./V2TabBar.type";

export interface SortableTabItemProps {
  tab: V2TabItemData;
  isActive: boolean;
  onSelect: (key: string) => void;
  onClose?: (key: string) => void;
  onContextMenu?: (key: string, event: React.MouseEvent) => void;
  tooltipSide?: V2PopoverSide | `${V2PopoverSide}`;
}

export const SortableTabItem: React.FC<SortableTabItemProps> = ({
  tab,
  isActive,
  onSelect,
  onClose,
  onContextMenu,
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
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className="flex items-center shrink-0 touch-none"
    >
      <V2TabItem
        id={tabKey}
        label={typeof tab.label === "string" ? tab.label : String(tabKey)}
        icon={tab.icon as any}
        isActive={isActive}
        isClosable={tab.isClosable ?? true}
        isPinned={tab.isPinned ?? false}
        isDragging={isDragging}
        tooltipSide={tooltipSide}
        onClick={() => onSelect(tabKey)}
        onClose={() => onClose?.(tabKey)}
        onContextMenu={(e) => onContextMenu?.(tabKey, e)}
      />
    </div>
  );
};

SortableTabItem.displayName = "SortableTabItem";
