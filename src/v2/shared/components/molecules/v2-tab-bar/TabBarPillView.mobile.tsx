import * as React from "react";
import { cn } from "@/v2/shared/utils/cn";
import { GLASS_BAR_CLASS } from "@/v2/shared/ui/floating-surface";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { TabBarPillItem } from "./TabBarPillItem";
import { useSlidingTabIndicator } from "./useSlidingTabIndicator";
import {
  V2TabBarVariant,
  type TabBarPillViewProps,
  type V2TabBarPillVariant,
  type V2TabItemData,
} from "./V2TabBar.type";

export const TabBarPillViewMobile: React.FC<TabBarPillViewProps> = ({
  tabs,
  variant,
  activeKey,
  onSelect,
  onTabClose,
  onTabContextMenu,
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
    enabled: variant === V2TabBarVariant.HEADER,
    extraDeps: [tabs],
  });

  const renderPillItems = (v: V2TabBarPillVariant) =>
    tabs.map((tab: V2TabItemData) => {
      const tabKey = (tab.key ?? tab.id) || "";
      return (
        <TabBarPillItem
          key={tabKey}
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
          "relative flex items-center px-3 border-b border-border/70 dark:border-white/[0.06]",
          compact
            ? "h-9 min-h-[36px] py-1 bg-[color:var(--main-panel-bg,var(--background))] backdrop-blur-md"
            : transparent
              ? "py-1.5 bg-transparent"
              : cn("py-1.5", GLASS_BAR_CLASS),
          "shrink-0 w-full overflow-hidden",
          className,
        )}
      >
        <div
          ref={headerContainerRef}
          className={cn(
            "relative flex items-center gap-1.5 overflow-x-auto touch-pan-x scrollbar-none flex-1 min-w-0 py-0.5 pr-6 [-webkit-overflow-scrolling:touch]",
            listClassName,
          )}
        >
          <div
            ref={headerIndicatorRef}
            role="presentation"
            aria-hidden="true"
            data-tabs-indicator
            className="pointer-events-none absolute rounded-md border will-change-[left,width] transition-all duration-200 ease-out z-0"
            style={{
              width: 0,
              opacity: 0,
              backgroundColor: "var(--tab-pill-active-bg, #0f172a)",
              borderColor: "var(--tab-pill-active-border, transparent)",
              boxShadow:
                "var(--tab-pill-active-shadow, 0 1px 2px rgba(15, 23, 42, 0.08))",
            }}
          />
          {renderPillItems(V2TabBarVariant.HEADER)}
        </div>
        {/* Subtle edge fade indicator for horizontal scroll hint */}
        <div
          className="pointer-events-none absolute right-0 top-0 bottom-0 w-6 bg-gradient-to-l from-[var(--table-header-bg,rgba(244,246,248,0.65))] to-transparent z-20"
          aria-hidden="true"
        />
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
          "inline-flex items-center gap-1 p-0.5 rounded-lg bg-slate-100/90 dark:bg-[#161a22]/90 border border-slate-200/70 dark:border-white/[0.06] shadow-xs h-auto select-none overflow-x-auto scrollbar-none w-full [-webkit-overflow-scrolling:touch]",
          className,
        )}
      >
        {renderPillItems(V2TabBarVariant.BUTTON_GROUP)}
      </div>
    );
  }

  // variant === "sub"
  return (
    <div
      role="tablist"
      aria-label={
        ariaLabel || t("v2.tabBar.subAriaLabel", "Drawer Sub Navigation Tabs")
      }
      className={cn("flex flex-col gap-2 pb-2 select-none w-full", className)}
    >
      {/* Row 1: Sub Tabs Carousel */}
      <div className="relative w-full overflow-x-auto touch-pan-x scrollbar-none [-webkit-overflow-scrolling:touch] py-0.5">
        <div
          ref={subContainerRef}
          className={cn(
            "relative inline-flex items-center gap-1 p-[3px] rounded-lg bg-muted border border-border shadow-xs h-8",
            stretch && "flex w-full",
          )}
        >
          <div
            ref={subIndicatorRef}
            role="presentation"
            aria-hidden="true"
            data-tabs-indicator
            className="pointer-events-none absolute rounded-md bg-surface dark:bg-surface-hover border border-border dark:border-primary/25 shadow-[0_1px_3px_rgba(0,0,0,0.08),0_1px_2px_rgba(0,0,0,0.04)] dark:shadow-[0_2px_6px_rgba(0,0,0,0.4)] will-change-[left,width] transition-all duration-180 ease-out z-0"
            style={{ width: 0, opacity: 0 }}
          />
          {renderPillItems(V2TabBarVariant.SUB)}
        </div>
      </div>

      {/* Row 2: Extra Actions / Button Group (neatly organized on mobile) */}
      {extra && (
        <div className="w-full flex items-center overflow-x-auto touch-pan-x scrollbar-none [-webkit-overflow-scrolling:touch] pt-0.5">
          {extra}
        </div>
      )}
    </div>
  );
};

TabBarPillViewMobile.displayName = "TabBarPillViewMobile";
