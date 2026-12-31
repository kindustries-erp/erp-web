import * as React from "react";
import { cn } from "@/v2/shared/utils/cn";
import {
  AppTooltip,
  V2Button,
  V2Icon,
  V2Text,
  V2Badge,
  V2BadgeSize,
  X,
} from "@/v2/shared/components/atoms";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { V2PopoverSide } from "@/v2/shared/types";
import { TabBarPillIcon } from "./TabBarPillIcon";
import { TabBarStatsInfo } from "./TabBarStatsInfo";
import {
  PILL_DOT_COLORS,
  getPillBadgeCls,
  getPillContainerCls,
} from "./TabBarPillItem.helper";
import {
  V2TabBarVariant,
  type TabBarPillDisplayProps,
  type V2TabBarPillVariant,
  type V2TabItemData,
} from "./V2TabBar.type";

interface TabBarPillItemProps extends TabBarPillDisplayProps {
  tab: V2TabItemData;
  isActive: boolean;
  variant: V2TabBarPillVariant;
  onSelect: (key: string) => void;
  onClose?: (key: string) => void;
  onContextMenu?: (key: string, event: React.MouseEvent) => void;
  forceActiveBg?: boolean;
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
  forceActiveBg = false,
  activeLabelOnly = false,
}) => {
  const { t } = useV2Translation();
  const tabKey = (tab.key ?? tab.id) || "";
  const labelText = typeof tab.label === "string" ? tab.label : undefined;
  const isHeader = variant === V2TabBarVariant.HEADER;
  const isSub = variant === V2TabBarVariant.SUB;
  const isPinned = isHeader && Boolean(tab.isPinned);
  const iconOnly =
    isPinned || (isSub && activeLabelOnly && !isActive && Boolean(tab.icon));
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
      aria-label={iconOnly ? labelText : undefined}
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
        "group whitespace-nowrap transition-colors duration-150 cursor-pointer select-none inline-flex items-center justify-center leading-none",
        isSub && stretch ? "min-w-0 flex-1" : "shrink-0",
        isHeader ? "gap-0" : isSub ? "gap-1" : "gap-1.5",
        getPillContainerCls({
          variant,
          isActive,
          compact,
          isPinned,
          forceActiveBg,
        }),
        tab.disabled && "opacity-50 cursor-not-allowed hover:bg-transparent",
      )}
    >
      <TabBarPillIcon
        tab={tab}
        variant={variant}
        isActive={isActive}
        isPinned={iconOnly}
      />
      {iconOnly ? (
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
            name: labelText ?? tabKey,
            defaultValue: `Đóng tab ${labelText ?? tabKey}`,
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

  return iconOnly && tab.label ? (
    <AppTooltip content={tab.label} side={tooltipSide}>
      {buttonNode}
    </AppTooltip>
  ) : (
    buttonNode
  );
};
