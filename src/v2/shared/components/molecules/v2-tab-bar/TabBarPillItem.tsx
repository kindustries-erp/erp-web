import * as React from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/v2/shared/utils/cn";
import {
  AppTooltip,
  V2Button,
  V2Icon,
  V2Text,
  V2Badge,
  V2BadgeSize,
  Pin,
  X,
} from "@/v2/shared/components/atoms";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { V2PopoverSide } from "@/v2/shared/types";
import { TabBarStatsInfo } from "./TabBarStatsInfo";
import {
  PILL_DOT_COLORS,
  getPillBadgeCls,
  getPillContainerCls,
  getPillIconColorCls,
} from "./TabBarPillItem.helper";
import {
  V2TabBarVariant,
  type V2TabBarPillVariant,
  type V2TabItemData,
} from "./V2TabBar.type";

interface TabBarPillItemProps {
  tab: V2TabItemData;
  isActive: boolean;
  variant: V2TabBarPillVariant;
  onSelect: (key: string) => void;
  onClose?: (key: string) => void;
  onContextMenu?: (key: string, event: React.MouseEvent) => void;
  compact?: boolean;
  tooltipSide?: V2PopoverSide | `${V2PopoverSide}`;
  stretch?: boolean;
}

function renderPillIcon(params: {
  tab: V2TabItemData;
  variant: V2TabBarPillVariant;
  isActive: boolean;
  isPinned: boolean;
}) {
  const { tab, variant, isActive, isPinned } = params;
  const effectiveIcon = tab.icon ?? (isPinned ? Pin : undefined);
  if (!effectiveIcon) return null;

  const isHeaderOrSub =
    variant === V2TabBarVariant.SUB || variant === V2TabBarVariant.HEADER;
  const colorCls = getPillIconColorCls({
    variant,
    isActive,
    hasSlidingRule: isHeaderOrSub,
  });

  if (isHeaderOrSub) {
    const showAlways = tab.alwaysShowIcon || isPinned;
    const activeMargin =
      variant === V2TabBarVariant.HEADER ? "mr-1.5" : "mr-0.5";
    const iconCls = cn(
      "shrink-0 transition-all duration-150 ease-out",
      showAlways
        ? isPinned
          ? "w-3.5 h-3.5 opacity-100 mr-0"
          : cn("w-3.5 h-3.5 opacity-100", activeMargin)
        : isActive
          ? cn("w-3.5 h-3.5 opacity-100", activeMargin)
          : "w-0 h-0 opacity-0 overflow-hidden mr-0",
      colorCls,
    );

    if (React.isValidElement(effectiveIcon)) {
      return (
        <V2Text
          as="span"
          color="inherit"
          className={cn(
            "inline-flex items-center justify-center leading-none",
            iconCls,
          )}
        >
          {effectiveIcon}
        </V2Text>
      );
    }
    return (
      <V2Icon
        icon={effectiveIcon as LucideIcon}
        size={14}
        className={iconCls}
      />
    );
  }

  if (React.isValidElement(effectiveIcon)) {
    return (
      <V2Text
        as="span"
        color="inherit"
        className={cn(
          "inline-flex items-center justify-center leading-none shrink-0",
          colorCls,
        )}
      >
        {effectiveIcon}
      </V2Text>
    );
  }
  return (
    <V2Icon
      icon={effectiveIcon as LucideIcon}
      size={14}
      className={cn("shrink-0 h-3.5 w-3.5", colorCls)}
    />
  );
}

export const TabBarPillItem: React.FC<TabBarPillItemProps> = ({
  tab,
  isActive,
  variant,
  onSelect,
  onClose,
  onContextMenu,
  compact = false,
  tooltipSide = V2PopoverSide.TOP,
  stretch = false,
}) => {
  const { t } = useV2Translation();
  const tabKey = (tab.key ?? tab.id) || "";
  const isHeader = variant === V2TabBarVariant.HEADER;
  const isSub = variant === V2TabBarVariant.SUB;
  const isPinned = isHeader && Boolean(tab.isPinned);
  const canClose =
    isHeader && Boolean(onClose) && tab.isClosable !== false && !isPinned;

  const buttonNode = (
    <V2Button
      type="button"
      role="tab"
      variant={isSub ? "pill-tab" : "ghost"}
      size={isSub ? "pill-sm" : "xs"}
      disabled={tab.disabled}
      aria-selected={isActive}
      aria-label={
        isPinned && typeof tab.label === "string" ? tab.label : undefined
      }
      data-active={isActive ? "true" : "false"}
      data-pinned={isPinned ? "true" : undefined}
      data-state={isActive ? "active" : "inactive"}
      data-testid={isHeader ? `v2-tab-item-${tabKey}` : undefined}
      aria-controls={`${variant}-panel-${tabKey}`}
      id={`${variant}-tab-${tabKey}`}
      onClick={() => !tab.disabled && onSelect(tabKey)}
      onContextMenu={
        onContextMenu ? (e) => onContextMenu(tabKey, e) : undefined
      }
      className={cn(
        "group whitespace-nowrap transition-all duration-150 cursor-pointer select-none inline-flex items-center justify-center leading-none",
        isSub && stretch ? "min-w-0 flex-1" : "shrink-0",
        isHeader ? "gap-0" : isSub ? "gap-1" : "gap-1.5",
        getPillContainerCls({ variant, isActive, compact, isPinned }),
        tab.disabled && "opacity-50 cursor-not-allowed hover:bg-transparent",
      )}
    >
      {renderPillIcon({ tab, variant, isActive, isPinned })}
      {isPinned ? (
        <span className="sr-only">{tab.label}</span>
      ) : (
        <V2Text
          as="span"
          variant={isSub ? "tab-pill" : "body-sm"}
          color="inherit"
          className={cn(
            "leading-none text-inherit",
            isSub
              ? "tracking-tight text-xs"
              : compact
                ? "text-[11px] max-w-[130px] truncate"
                : "text-xs",
            isActive ? "font-semibold" : "font-medium",
          )}
        >
          {tab.label}
        </V2Text>
      )}
      {tab.dot && (
        <span
          aria-hidden="true"
          className={cn(
            "w-1.5 h-1.5 rounded-full inline-block",
            isHeader ? "ml-1.5" : "ml-0.5",
            PILL_DOT_COLORS[tab.dotColor || "emerald"] || "bg-emerald-500",
          )}
        />
      )}
      {tab.badgeCount !== undefined && tab.badgeCount > 0 && (
        <V2Badge
          size={V2BadgeSize.XS}
          className={cn(
            "justify-center rounded-full leading-none shrink-0 font-mono transition-colors border-0 min-w-[16px] h-4 text-[10px]",
            isSub ? "px-1.5 ml-1" : isHeader ? "px-1 ml-1.5" : "px-1",
            getPillBadgeCls(variant, isActive),
          )}
        >
          {tab.badgeCount > 99 ? "99+" : tab.badgeCount}
        </V2Badge>
      )}
      {isHeader && (
        <TabBarStatsInfo tab={tab} isActive={isActive} className="ml-1" />
      )}
      {canClose && (
        <span
          role="button"
          tabIndex={-1}
          aria-label={t("v2.tabBar.closeTab", {
            name: typeof tab.label === "string" ? tab.label : tabKey,
            defaultValue: `Đóng tab ${typeof tab.label === "string" ? tab.label : tabKey}`,
          })}
          onClick={(e) => {
            e.stopPropagation();
            onClose?.(tabKey);
          }}
          className={cn(
            "h-4 p-0 rounded-md transition-all duration-150 ease-out inline-flex items-center justify-center shrink-0",
            "w-0 ml-0 opacity-0 overflow-hidden scale-75 pointer-events-none",
            "group-hover:w-4 group-hover:ml-1.5 group-hover:opacity-100 group-hover:scale-100 group-hover:pointer-events-auto",
            isActive ? "hover:bg-white/20" : "hover:bg-muted",
          )}
        >
          <V2Icon icon={X} size={12} aria-hidden="true" />
        </span>
      )}
    </V2Button>
  );

  return isPinned && tab.label ? (
    <AppTooltip content={tab.label} side={tooltipSide}>
      {buttonNode}
    </AppTooltip>
  ) : (
    buttonNode
  );
};
