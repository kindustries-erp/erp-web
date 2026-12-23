import * as React from "react";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
  type Modifier,
} from "@dnd-kit/core";
import {
  SortableContext,
  horizontalListSortingStrategy,
  sortableKeyboardCoordinates,
  arrayMove,
} from "@dnd-kit/sortable";
import { V2Divider } from "@/v2/shared/components/atoms";
import type { V2PopoverSide } from "@/v2/shared/types";
import { SortableTabItem } from "./SortableTabItem";
import type { V2TabItemData } from "./V2TabBar.type";

const restrictToHorizontalAxis: Modifier = ({ transform }) => ({
  ...transform,
  y: 0,
});

interface TabBarHeaderSortableListProps {
  tabs: V2TabItemData[];
  activeKey: string;
  onSelect: (key: string) => void;
  onTabClose?: (key: string) => void;
  onTabContextMenu?: (key: string, event: React.MouseEvent) => void;
  onTabsReorder: (newTabs: V2TabItemData[]) => void;
  compact?: boolean;
  tooltipSide?: V2PopoverSide | `${V2PopoverSide}`;
  forceActiveBg?: boolean;
  onDraggingChange?: (isDragging: boolean) => void;
}

export const TabBarHeaderSortableList: React.FC<
  TabBarHeaderSortableListProps
> = ({
  tabs: initialTabs,
  activeKey,
  onSelect,
  onTabClose,
  onTabContextMenu,
  onTabsReorder,
  compact,
  tooltipSide,
  forceActiveBg,
  onDraggingChange,
}) => {
  const [items, setItems] = React.useState<V2TabItemData[]>(initialTabs);
  const [prevInitialTabs, setPrevInitialTabs] =
    React.useState<V2TabItemData[]>(initialTabs);

  if (prevInitialTabs !== initialTabs) {
    setPrevInitialTabs(initialTabs);
    setItems(initialTabs);
  }

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const pinnedItems = React.useMemo(
    () => items.filter((t) => t.isPinned),
    [items],
  );
  const unpinnedItems = React.useMemo(
    () => items.filter((t) => !t.isPinned),
    [items],
  );

  const handleDragStart = React.useCallback(() => {
    onDraggingChange?.(true);
  }, [onDraggingChange]);

  const handleDragCancel = React.useCallback(() => {
    onDraggingChange?.(false);
  }, [onDraggingChange]);

  const handleGroupDragEnd = React.useCallback(
    (group: "pinned" | "unpinned") => (event: DragEndEvent) => {
      onDraggingChange?.(false);
      const { active, over } = event;
      if (!over || active.id === over.id) return;

      const groupList = group === "pinned" ? pinnedItems : unpinnedItems;
      const oldIdx = groupList.findIndex(
        (t) => ((t.id ?? t.key) || "") === active.id,
      );
      const newIdx = groupList.findIndex(
        (t) => ((t.id ?? t.key) || "") === over.id,
      );
      if (oldIdx === -1 || newIdx === -1) return;

      const movedGroup = arrayMove(groupList, oldIdx, newIdx);
      const reordered =
        group === "pinned"
          ? [...movedGroup, ...unpinnedItems]
          : [...pinnedItems, ...movedGroup];

      setItems(reordered);
      onTabsReorder(reordered);
    },
    [pinnedItems, unpinnedItems, onTabsReorder, onDraggingChange],
  );

  const renderGroup = (
    group: "pinned" | "unpinned",
    groupItems: V2TabItemData[],
  ) => {
    if (groupItems.length === 0) return null;
    const keys = groupItems.map((t) => (t.id ?? t.key) || "");
    return (
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        modifiers={[restrictToHorizontalAxis]}
        autoScroll={{ threshold: { x: 0.1, y: 0 } }}
        onDragStart={handleDragStart}
        onDragCancel={handleDragCancel}
        onDragEnd={handleGroupDragEnd(group)}
      >
        <SortableContext items={keys} strategy={horizontalListSortingStrategy}>
          {groupItems.map((tab) => {
            const tabKey = (tab.id ?? tab.key) || "";
            return (
              <SortableTabItem
                key={tabKey}
                tab={tab}
                isActive={activeKey === tabKey}
                onSelect={onSelect}
                onClose={onTabClose}
                onContextMenu={onTabContextMenu}
                compact={compact}
                tooltipSide={tooltipSide}
                forceActiveBg={forceActiveBg}
              />
            );
          })}
        </SortableContext>
      </DndContext>
    );
  };

  return (
    <>
      {renderGroup("pinned", pinnedItems)}
      {pinnedItems.length > 0 && unpinnedItems.length > 0 && (
        <V2Divider
          orientation="vertical"
          data-testid="v2-tab-bar-pinned-divider"
          className="h-4 w-px min-w-[1px] bg-border mx-1 shrink-0"
        />
      )}
      {renderGroup("unpinned", unpinnedItems)}
    </>
  );
};
