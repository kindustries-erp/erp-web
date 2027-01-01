import * as React from "react";
import { TabBarPageView } from "./TabBarPageView";
import { TabBarPillView } from "./TabBarPillView";
import { TabBarChipView } from "./TabBarChipView";
import { TabBarUnderlineView } from "./TabBarUnderlineView";
import { V2TabBarVariant, type V2TabBarProps } from "./V2TabBar.type";

export const V2TabBar: React.FC<V2TabBarProps> = ({
  tabs,
  activeTabId,
  activeTabKey,
  onTabSelect,
  onTabChange,
  onTabClose,
  onTabContextMenu,
  onTabsReorder,
  variant = V2TabBarVariant.HEADER,
  compact = false,
  transparent = false,
  extra,
  className,
  listClassName,
  ariaLabel,
  stretch,
  activeLabelOnly,
  density,
  metricMode,
  equalWidth,
  indicator,
  tooltipSide,
}) => {
  const activeKey =
    activeTabKey ?? activeTabId ?? tabs?.[0]?.id ?? tabs?.[0]?.key ?? "";

  const handleSelect = React.useCallback(
    (key: string) => {
      onTabSelect?.(key);
      onTabChange?.(key);
    },
    [onTabSelect, onTabChange],
  );

  if (variant === V2TabBarVariant.PAGE) {
    return (
      <TabBarPageView
        tabs={tabs}
        activeKey={activeKey}
        onSelect={handleSelect}
        extra={extra}
        className={className}
        ariaLabel={ariaLabel}
      />
    );
  }

  if (variant === V2TabBarVariant.STATUS_CHIP) {
    return (
      <TabBarChipView
        tabs={tabs}
        activeKey={activeKey}
        onSelect={handleSelect}
        extra={extra}
        className={className}
        ariaLabel={ariaLabel}
        density={density}
        metricMode={metricMode}
        equalWidth={equalWidth}
        indicator={indicator}
      />
    );
  }

  if (variant === V2TabBarVariant.UNDERLINE) {
    return (
      <TabBarUnderlineView
        tabs={tabs}
        activeKey={activeKey}
        onSelect={handleSelect}
        extra={extra}
        className={className}
        ariaLabel={ariaLabel}
        stretch={stretch}
      />
    );
  }

  return (
    <TabBarPillView
      tabs={tabs}
      variant={variant}
      activeKey={activeKey}
      onSelect={handleSelect}
      onTabClose={onTabClose}
      onTabContextMenu={onTabContextMenu}
      onTabsReorder={onTabsReorder}
      compact={compact}
      transparent={transparent}
      tooltipSide={tooltipSide}
      extra={extra}
      className={className}
      listClassName={listClassName}
      ariaLabel={ariaLabel}
      stretch={stretch}
      activeLabelOnly={activeLabelOnly}
    />
  );
};
V2TabBar.displayName = "V2TabBar";
