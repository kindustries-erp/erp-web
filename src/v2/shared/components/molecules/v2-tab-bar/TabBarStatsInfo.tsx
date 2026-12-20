import * as React from "react";
import { V2Tooltip } from "@/v2/shared/components/atoms";
import { Info } from "@/v2/shared/components/atoms/v2-icon/icons";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import { buildChipTooltip } from "./TabBarChipTooltip.helper";
import { TabBarChipTooltip } from "./TabBarChipTooltip";
import type { V2TabItemData } from "./V2TabBar.type";

export interface TabBarStatsInfoProps {
  tab: V2TabItemData;
  isActive?: boolean;
  className?: string;
}

/**
 * Icon thông tin `(i)` đặt trong/cạnh tab (`PAGE` / `HEADER`).
 * Dùng `<span role="button">` để đặt được bên trong `<V2Button role="tab">` mà không lồng button.
 * Chỉ hiển thị khi tab có số liệu thống kê (`tooltipRows`, `metrics` hoặc `subValue`).
 */
export const TabBarStatsInfo: React.FC<TabBarStatsInfoProps> = ({
  tab,
  isActive = false,
  className,
}) => {
  const { t } = useV2Translation();

  const hasDetailedStats = Boolean(
    tab.tooltipRows?.length ||
    tab.metrics?.length ||
    tab.subValue !== undefined,
  );
  if (!hasDetailedStats) return null;

  const tooltip = buildChipTooltip(tab);
  if (!tooltip || tooltip.rows.length === 0) return null;

  const labelText =
    typeof tab.label === "string" && tab.label.length > 0
      ? tab.label
      : undefined;

  return (
    <V2Tooltip
      side="bottom"
      delayDuration={150}
      className="!animate-none"
      content={<TabBarChipTooltip {...tooltip} />}
    >
      <span
        role="button"
        tabIndex={-1}
        data-testid="tab-bar-stats-info"
        aria-label={
          labelText
            ? t("v2.tabBar.statsInfoAriaWithLabel", {
                label: labelText,
                defaultValue: `Xem thống kê ${labelText}`,
              })
            : t("v2.tabBar.statsInfoAria", "Xem thống kê tab")
        }
        onClick={(e) => {
          e.stopPropagation();
        }}
        className={cn(
          "inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-help",
          isActive
            ? "text-current opacity-80 hover:bg-[color:color-mix(in_srgb,currentColor_18%,transparent)] hover:opacity-100"
            : "text-muted-fg/80 hover:bg-muted/70 hover:text-foreground",
          className,
        )}
      >
        <Info className="h-3.5 w-3.5" />
      </span>
    </V2Tooltip>
  );
};

TabBarStatsInfo.displayName = "TabBarStatsInfo";
