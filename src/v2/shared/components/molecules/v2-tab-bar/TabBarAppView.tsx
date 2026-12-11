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
import { cn } from "@/v2/shared/utils/cn";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { SortableTabItem } from "./SortableTabItem";
import type { V2TabItemData } from "./V2TabBar.type";

interface TabBarAppViewProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  "onSelect"
> {
  tabs: V2TabItemData[];
  activeKey: string;
  onSelect: (key: string) => void;
  onTabClose?: (key: string) => void;
  onTabContextMenu?: (key: string, event: React.MouseEvent) => void;
  onTabsReorder?: (newTabs: V2TabItemData[]) => void;
  extra?: React.ReactNode;
  className?: string;
  ariaLabel?: string;
  tooltipSide?: V2PopoverSide | `${V2PopoverSide}`;
}

const restrictToHorizontalAxis: Modifier = ({ transform }) => ({
  ...transform,
  y: 0,
});

export const TabBarAppView: React.FC<TabBarAppViewProps> = ({
  tabs: initialTabs,
  activeKey,
  onSelect,
  onTabClose,
  onTabContextMenu,
  onTabsReorder,
  extra,
  className,
  ariaLabel,
  tooltipSide,
}) => {
  const { t } = useV2Translation();
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const [items, setItems] = React.useState<V2TabItemData[]>(initialTabs);

  React.useEffect(() => {
    setItems(initialTabs);
  }, [initialTabs]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const handleDragEnd = React.useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;
      if (!over || active.id === over.id) return;
      setItems((currentItems) => {
        const oldIndex = currentItems.findIndex(
          (item) => ((item.id ?? item.key) || "") === active.id,
        );
        const newIndex = currentItems.findIndex(
          (item) => ((item.id ?? item.key) || "") === over.id,
        );
        if (oldIndex === -1 || newIndex === -1) return currentItems;

        const moved = arrayMove(currentItems, oldIndex, newIndex);
        const reordered = [
          ...moved.filter((t) => t.isPinned),
          ...moved.filter((t) => !t.isPinned),
        ];
        onTabsReorder?.(reordered);
        return reordered;
      });
    },
    [onTabsReorder],
  );

  const handleWheel = React.useCallback((e: React.WheelEvent) => {
    if (scrollRef.current && e.deltaY !== 0) {
      scrollRef.current.scrollLeft += e.deltaY;
    }
  }, []);

  const tabKeys = React.useMemo(
    () => items.map((tab) => (tab.id ?? tab.key) || ""),
    [items],
  );
  const lastPinnedIndex = React.useMemo(() => {
    let idx = -1;
    items.forEach((tab, i) => {
      if (tab.isPinned) idx = i;
    });
    return idx;
  }, [items]);
  const hasUnpinned = React.useMemo(
    () => items.some((tab) => !tab.isPinned),
    [items],
  );

  return (
    <div
      data-testid="v2-tab-bar"
      role="tablist"
      aria-label={ariaLabel || t("v2.tabBar.ariaLabel", "Thanh tab đa nhiệm")}
      className={cn(
        "v2-tab-bar flex h-9 min-h-[36px] w-full bg-[color:var(--main-panel-bg,var(--background))] backdrop-blur-md px-3 sm:px-4 select-none flex-shrink-0 rounded-t-2xl border-b border-[color:var(--main-panel-border,var(--border))] items-center justify-between",
        className,
      )}
    >
      <div
        ref={scrollRef}
        onWheel={handleWheel}
        className="flex items-center gap-1.5 flex-1 min-w-0 h-full overflow-x-auto overflow-y-hidden overscroll-none scrollbar-none py-1 mr-2"
      >
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          modifiers={[restrictToHorizontalAxis]}
          autoScroll={{ threshold: { x: 0.1, y: 0 } }}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={tabKeys}
            strategy={horizontalListSortingStrategy}
          >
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
                    tooltipSide={tooltipSide}
                  />
                  {index === lastPinnedIndex && hasUnpinned && (
                    <V2Divider
                      orientation="vertical"
                      data-testid="v2-tab-bar-pinned-divider"
                      className="h-4 w-px min-w-[1px] bg-[color:var(--main-panel-border,var(--border))] mx-1.5 shrink-0"
                    />
                  )}
                </React.Fragment>
              );
            })}
          </SortableContext>
        </DndContext>
      </div>
      {extra && (
        <div className="flex items-center gap-2 shrink-0 ml-auto z-10 pl-1">
          {extra}
        </div>
      )}
    </div>
  );
};

TabBarAppView.displayName = "TabBarAppView";
