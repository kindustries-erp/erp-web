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

  const handleDragEnd = React.useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;
      if (!over || active.id === over.id) return;
      setItems((current) => {
        const oldIdx = current.findIndex(
          (t) => ((t.id ?? t.key) || "") === active.id,
        );
        const newIdx = current.findIndex(
          (t) => ((t.id ?? t.key) || "") === over.id,
        );
        if (oldIdx === -1 || newIdx === -1) return current;
        const moved = arrayMove(current, oldIdx, newIdx);
        const reordered = [
          ...moved.filter((t) => t.isPinned),
          ...moved.filter((t) => !t.isPinned),
        ];
        onTabsReorder(reordered);
        return reordered;
      });
    },
    [onTabsReorder],
  );

  const tabKeys = React.useMemo(
    () => items.map((t) => (t.id ?? t.key) || ""),
    [items],
  );
  const lastPinnedIndex = React.useMemo(() => {
    let idx = -1;
    items.forEach((t, i) => {
      if (t.isPinned) idx = i;
    });
    return idx;
  }, [items]);
  const hasUnpinned = React.useMemo(
    () => items.some((t) => !t.isPinned),
    [items],
  );

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      modifiers={[restrictToHorizontalAxis]}
      autoScroll={{ threshold: { x: 0.1, y: 0 } }}
      onDragEnd={handleDragEnd}
    >
      <SortableContext items={tabKeys} strategy={horizontalListSortingStrategy}>
        {items.map((tab, index) => {
          const tabKey = (tab.id ?? tab.key) || "";
          return (
            <React.Fragment key={tabKey}>
              <SortableTabItem
                tab={tab}
                isActive={activeKey === tabKey}
                onSelect={onSelect}
                onClose={onTabClose}
                onContextMenu={onTabContextMenu}
                compact={compact}
                tooltipSide={tooltipSide}
              />
              {index === lastPinnedIndex && hasUnpinned && (
                <V2Divider
                  orientation="vertical"
                  data-testid="v2-tab-bar-pinned-divider"
                  className="h-4 w-px min-w-[1px] bg-border mx-1 shrink-0"
                />
              )}
            </React.Fragment>
          );
        })}
      </SortableContext>
    </DndContext>
  );
};
