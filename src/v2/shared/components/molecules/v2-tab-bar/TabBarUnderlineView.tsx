import * as React from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/v2/shared/utils/cn";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  V2Badge,
  V2BadgeSize,
  V2Button,
  V2Icon,
  V2Text,
} from "@/v2/shared/components/atoms";
import { useSlidingTabIndicator } from "./useSlidingTabIndicator";
import type { V2TabItemData } from "./V2TabBar.type";

export interface TabBarUnderlineViewProps {
  tabs: V2TabItemData[];
  activeKey: string;
  onSelect: (key: string) => void;
  extra?: React.ReactNode;
  className?: string;
  ariaLabel?: string;
  stretch?: boolean;
}

const DOT_COLORS: Record<string, string> = {
  emerald: "bg-emerald-500",
  amber: "bg-amber-500",
  rose: "bg-rose-500",
  primary: "bg-primary",
};

const renderUnderlineIcon = (tab: V2TabItemData, isActive: boolean) => {
  if (!tab.icon) return null;
  const colorCls = cn(
    "shrink-0 w-3.5 h-3.5 transition-colors duration-150",
    isActive ? "text-primary" : "text-muted-fg/70 group-hover:text-foreground",
  );
  if (React.isValidElement(tab.icon)) {
    return (
      <V2Text
        as="span"
        color="inherit"
        className={cn(
          "inline-flex items-center justify-center leading-none",
          colorCls,
        )}
      >
        {tab.icon}
      </V2Text>
    );
  }
  return (
    <V2Icon icon={tab.icon as LucideIcon} size={14} className={colorCls} />
  );
};

export const TabBarUnderlineView: React.FC<TabBarUnderlineViewProps> = ({
  tabs,
  activeKey,
  onSelect,
  extra,
  className,
  ariaLabel,
  stretch = false,
}) => {
  const { t } = useV2Translation();
  const containerRef = React.useRef<HTMLDivElement>(null);
  const indicatorRef = React.useRef<HTMLDivElement>(null);

  useSlidingTabIndicator({
    containerRef,
    indicatorRef,
    activeKey,
    enabled: true,
    extraDeps: [tabs],
  });

  return (
    <div
      role="tablist"
      aria-label={
        ariaLabel || t("v2.tabBar.subAriaLabel", "Drawer Sub Navigation Tabs")
      }
      className={cn(
        "flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-1.5 select-none w-full",
        className,
      )}
    >
      <div
        ref={containerRef}
        className={cn(
          "relative flex items-center gap-1 border-b border-border overflow-x-auto overflow-y-hidden touch-pan-x scrollbar-none [-webkit-overflow-scrolling:touch] min-w-0",
          stretch ? "w-full" : "flex-1",
        )}
      >
        <div
          ref={indicatorRef}
          role="presentation"
          aria-hidden="true"
          data-tabs-indicator
          className="pointer-events-none absolute flex items-end will-change-[left,width] transition-all duration-180 ease-out z-10"
          style={{ width: 0, opacity: 0 }}
        >
          <div className="w-full h-[2px] rounded-full bg-primary" />
        </div>

        {tabs.map((tab) => {
          const tabKey = (tab.key ?? tab.id) || "";
          const isActive = activeKey === tabKey;
          return (
            <V2Button
              key={tabKey}
              type="button"
              role="tab"
              variant="ghost"
              disabled={tab.disabled}
              aria-selected={isActive}
              data-active={isActive ? "true" : "false"}
              data-state={isActive ? "active" : "inactive"}
              aria-controls={`underline-panel-${tabKey}`}
              id={`underline-tab-${tabKey}`}
              onClick={() => !tab.disabled && onSelect(tabKey)}
              className={cn(
                "group relative h-auto min-h-[40px] sm:min-h-[34px] px-2.5 py-1.5 rounded-none rounded-t-md gap-1.5 whitespace-nowrap shadow-none transition-colors duration-150",
                stretch ? "flex-1 min-w-0 justify-center" : "shrink-0",
                isActive
                  ? "text-foreground font-semibold hover:bg-transparent hover:text-foreground"
                  : "text-muted-fg font-medium hover:text-foreground hover:bg-surface-hover",
                tab.disabled &&
                  "opacity-50 cursor-not-allowed hover:bg-transparent",
              )}
            >
              {renderUnderlineIcon(tab, isActive)}
              <V2Text
                as="span"
                variant="body-sm"
                color="inherit"
                className={cn(
                  "text-xs leading-none tracking-tight",
                  isActive ? "font-semibold" : "font-medium",
                )}
              >
                {tab.label}
              </V2Text>
              {tab.dot && (
                <V2Text
                  as="span"
                  aria-hidden="true"
                  className={cn(
                    "w-1.5 h-1.5 rounded-full inline-block ml-0.5",
                    DOT_COLORS[tab.dotColor || "emerald"] || "bg-emerald-500",
                  )}
                />
              )}
              {tab.badgeCount !== undefined && tab.badgeCount > 0 && (
                <V2Badge
                  size={V2BadgeSize.XS}
                  className={cn(
                    "min-w-[16px] h-4 px-1.5 rounded-full leading-none shrink-0 font-mono text-[10px] border-0 transition-colors",
                    isActive
                      ? "bg-teal-500/15 text-teal-700 dark:text-teal-300 font-semibold"
                      : "bg-muted text-muted-fg border border-border font-medium",
                  )}
                >
                  {tab.badgeCount > 99 ? "99+" : tab.badgeCount}
                </V2Badge>
              )}
            </V2Button>
          );
        })}
      </div>

      {extra && (
        <div className="flex items-center gap-2 shrink-0 sm:ml-auto overflow-x-auto touch-pan-x scrollbar-none">
          {extra}
        </div>
      )}
    </div>
  );
};

TabBarUnderlineView.displayName = "TabBarUnderlineView";
