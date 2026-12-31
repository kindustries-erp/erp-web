import * as React from "react";
import { cn } from "@/v2/shared/utils/cn";
import { V2Divider } from "@/v2/shared/components/atoms";
import { GLASS_BAR_CLASS } from "@/v2/shared/ui/floating-surface";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { TabBarHeaderSortableList } from "./TabBarHeaderSortableList";
import { TabBarPillItem } from "./TabBarPillItem";
import { useSlidingTabIndicator } from "./useSlidingTabIndicator";
import {
  V2TabBarVariant,
  type TabBarPillViewProps,
  type V2TabBarPillVariant,
  type V2TabItemData,
} from "./V2TabBar.type";

export const TabBarPillViewDesktop: React.FC<TabBarPillViewProps> = ({
  tabs,
  variant,
  activeKey,
  onSelect,
  onTabClose,
  onTabContextMenu,
  onTabsReorder,
  compact = false,
  transparent = false,
  tooltipSide,
  extra,
  className,
  listClassName,
  ariaLabel,
  stretch,
  activeLabelOnly,
}) => {
  const { t } = useV2Translation();
  const [isDraggingTabs, setIsDraggingTabs] = React.useState(false);
  const subContainerRef = React.useRef<HTMLDivElement>(null);
  const subIndicatorRef = React.useRef<HTMLDivElement>(null);
  const headerContainerRef = React.useRef<HTMLDivElement>(null);
  const headerIndicatorRef = React.useRef<HTMLDivElement>(null);

  useSlidingTabIndicator({
    containerRef: subContainerRef,
    indicatorRef: subIndicatorRef,
    activeKey,
    enabled: variant === V2TabBarVariant.SUB,
    extraDeps: [tabs],
  });

  useSlidingTabIndicator({
    containerRef: headerContainerRef,
    indicatorRef: headerIndicatorRef,
    activeKey,
    enabled: variant === V2TabBarVariant.HEADER && !isDraggingTabs,
    extraDeps: [tabs],
  });

  const lastPinnedIndex = React.useMemo(() => {
    let idx = -1;
    tabs.forEach((t, i) => {
      if (t.isPinned) idx = i;
    });
    return idx;
  }, [tabs]);
  const hasUnpinned = React.useMemo(
    () => tabs.some((t) => !t.isPinned),
    [tabs],
  );

  const renderPillItems = (v: V2TabBarPillVariant) =>
    tabs.map((tab: V2TabItemData, index: number) => {
      const tabKey = (tab.key ?? tab.id) || "";
      return (
        <React.Fragment key={tabKey}>
          <TabBarPillItem
            tab={tab}
            variant={v}
            isActive={activeKey === tabKey}
            onSelect={onSelect}
            onClose={v === V2TabBarVariant.HEADER ? onTabClose : undefined}
            onContextMenu={
              v === V2TabBarVariant.HEADER ? onTabContextMenu : undefined
            }
            compact={v === V2TabBarVariant.HEADER ? compact : false}
            tooltipSide={tooltipSide}
            stretch={stretch}
            activeLabelOnly={activeLabelOnly}
          />
          {v === V2TabBarVariant.HEADER &&
            index === lastPinnedIndex &&
            hasUnpinned && (
              <V2Divider
                orientation="vertical"
                data-testid="v2-tab-bar-pinned-divider"
                className="h-4 w-px min-w-[1px] bg-border mx-1 shrink-0"
              />
            )}
        </React.Fragment>
      );
    });

  if (variant === V2TabBarVariant.HEADER) {
    return (
      <div
        role="tablist"
        data-testid="v2-tab-bar"
        aria-label={
          ariaLabel ||
          t("v2.tabBar.headerAriaLabel", "Drawer Top Navigation Tabs")
        }
        className={cn(
          "flex items-center justify-between px-3 sm:px-4 md:px-[18px]",
          compact
            ? "h-9 min-h-[36px] py-1 bg-[color:var(--main-panel-bg,var(--background))] backdrop-blur-md"
            : transparent
              ? "min-h-[44px] py-1.5 bg-transparent"
              : cn("min-h-[44px] py-1.5", GLASS_BAR_CLASS),
          "border-b border-border/70 dark:border-white/[0.06] shrink-0 w-full gap-2",
          className,
        )}
      >
        <div
          ref={headerContainerRef}
          className={cn(
            "relative flex items-center gap-1.5 overflow-x-auto touch-pan-x scrollbar-none flex-1 min-w-0",
            listClassName,
          )}
        >
          <div
            ref={headerIndicatorRef}
            role="presentation"
            aria-hidden="true"
            data-tabs-indicator
            className={cn(
              "pointer-events-none absolute rounded-md border will-change-[left,width] transition-all duration-200 ease-out z-0",
              isDraggingTabs && "!opacity-0 transition-none",
            )}
            style={{
              width: 0,
              opacity: 0,
              backgroundColor: "var(--tab-pill-active-bg, #0f172a)",
              borderColor: "var(--tab-pill-active-border, transparent)",
              boxShadow:
                "var(--tab-pill-active-shadow, 0 1px 2px rgba(15, 23, 42, 0.08))",
            }}
          />
          {onTabsReorder ? (
            <TabBarHeaderSortableList
              tabs={tabs}
              activeKey={activeKey}
              onSelect={onSelect}
              onTabClose={onTabClose}
              onTabContextMenu={onTabContextMenu}
              onTabsReorder={onTabsReorder}
              compact={compact}
              tooltipSide={tooltipSide}
              forceActiveBg={isDraggingTabs}
              onDraggingChange={setIsDraggingTabs}
            />
          ) : (
            renderPillItems(V2TabBarVariant.HEADER)
          )}
        </div>
        {extra && (
          <div className="flex items-center gap-2 shrink-0 ml-auto">
            {extra}
          </div>
        )}
      </div>
    );
  }

  if (variant === V2TabBarVariant.BUTTON_GROUP) {
    return (
      <div
        role="tablist"
        data-testid="v2-tab-bar"
        aria-label={
          ariaLabel ||
          t("v2.tabBar.buttonGroupAriaLabel", "Nhóm nút chuyển đổi tab")
        }
        className={cn(
          "inline-flex items-center gap-1.5 p-0 bg-transparent border-0 shadow-none h-auto select-none",
          className,
        )}
      >
        {renderPillItems(V2TabBarVariant.BUTTON_GROUP)}
        {extra && (
          <div className="flex items-center gap-1.5 shrink-0 ml-auto">
            {extra}
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      role="tablist"
      aria-label={
        ariaLabel || t("v2.tabBar.subAriaLabel", "Drawer Sub Navigation Tabs")
      }
      className={cn(
        "flex flex-wrap items-center justify-between gap-2.5 pb-2 select-none w-full",
        className,
      )}
    >
      <div
        ref={subContainerRef}
        className={cn(
          "relative flex items-center gap-1 p-[3px] rounded-lg border border-border bg-muted shadow-[inset_0_1px_1px_rgba(15,23,42,.04)] dark:shadow-none overflow-x-auto overflow-y-hidden touch-pan-x scrollbar-none h-8 max-w-full",
          stretch && "w-full",
        )}
      >
        <div
          ref={subIndicatorRef}
          role="presentation"
          aria-hidden="true"
          data-tabs-indicator
          className="pointer-events-none absolute rounded-md bg-surface dark:bg-surface-hover border border-border dark:border-primary/25 shadow-[0_1px_2px_rgba(15,23,42,.06),0_2px_6px_-2px_rgba(15,23,42,.12)] dark:shadow-[0_2px_8px_rgba(0,0,0,0.35),inset_0_1px_0_rgba(255,255,255,0.06)] will-change-[left,width] transition-all duration-180 ease-out z-0"
          style={{ width: 0, opacity: 0 }}
        />
        {renderPillItems(V2TabBarVariant.SUB)}
      </div>
      {extra && (
        <div className="flex items-center gap-2 shrink-0 ml-auto">{extra}</div>
      )}
    </div>
  );
};

TabBarPillViewDesktop.displayName = "TabBarPillViewDesktop";
