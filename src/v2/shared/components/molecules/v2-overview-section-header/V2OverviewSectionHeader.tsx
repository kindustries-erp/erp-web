import * as React from "react";
import { V2Divider, V2Text } from "@/v2/shared/components/atoms";
import { cn } from "@/v2/shared/utils/cn";

export interface V2OverviewSectionHeaderProps {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  rightSlot?: React.ReactNode;
  className?: string;
}

/**
 * Tiêu đề nhóm cho trang tổng quan V2: group badge bên trái + horizontal divider ở giữa + slot hành động bên phải.
 */
export const V2OverviewSectionHeader: React.FC<
  V2OverviewSectionHeaderProps
> = ({ title, description, icon, rightSlot, className }) => (
  <div
    className={cn(
      "flex flex-wrap items-center justify-between gap-3 sm:flex-nowrap",
      className,
    )}
  >
    <div className="flex flex-wrap items-center gap-2 shrink-0">
      <h4 className="flex items-center gap-1.5 rounded-md border border-border/60 dark:border-white/[0.06] bg-surface px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-foreground shadow-2xs">
        {icon ? <span className="text-primary shrink-0">{icon}</span> : null}
        <span>{title}</span>
      </h4>
      {description ? (
        <V2Text variant="caption" color="muted" className="hidden lg:inline">
          {description}
        </V2Text>
      ) : null}
    </div>

    <div className="hidden flex-1 md:block">
      <V2Divider orientation="horizontal" />
    </div>

    {rightSlot ? <div className="shrink-0">{rightSlot}</div> : null}
  </div>
);
V2OverviewSectionHeader.displayName = "V2OverviewSectionHeader";
