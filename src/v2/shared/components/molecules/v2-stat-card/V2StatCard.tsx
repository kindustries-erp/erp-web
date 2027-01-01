import * as React from "react";
import { V2_ELEVATED_SURFACE_CLASS } from "@/v2/shared/constants/v2Surface";
import { V2_TONE_SOFT_CLASS } from "@/v2/shared/constants/v2Tone";
import { cn } from "@/v2/shared/utils/cn";
import type { V2StatCardProps, V2StatTrendDirection } from "./V2StatCard.type";

const TREND_CLASS: Record<V2StatTrendDirection, string> = {
  up: "text-emerald-600",
  down: "text-rose-600",
  flat: "text-muted-foreground",
};

export const V2StatCard: React.FC<V2StatCardProps> = ({
  label,
  value,
  unit,
  valueClassName,
  icon,
  iconTone,
  trend,
  footer,
  loading = false,
  elevated = false,
  className,
}) => (
  <div
    aria-busy={loading}
    className={cn(
      "flex flex-col gap-2 p-4",
      elevated
        ? V2_ELEVATED_SURFACE_CLASS
        : "rounded-lg border border-border bg-background",
      className,
    )}
  >
    <div className="flex items-center gap-2 text-sm text-muted-foreground">
      {icon && iconTone ? (
        <span
          aria-hidden
          className={cn(
            "grid h-7 w-7 shrink-0 place-items-center rounded-lg",
            V2_TONE_SOFT_CLASS[iconTone],
          )}
        >
          {icon}
        </span>
      ) : (
        icon
      )}
      <span>{label}</span>
    </div>
    {loading ? (
      <div className="h-8 w-24 animate-pulse rounded bg-muted" />
    ) : (
      <div className="flex items-baseline gap-1 tabular-nums">
        <span
          className={cn(
            "text-2xl font-semibold text-foreground",
            valueClassName,
          )}
        >
          {value}
        </span>
        {unit && <span className="text-sm text-muted-foreground">{unit}</span>}
      </div>
    )}
    {trend && (
      <span className={cn("text-xs", TREND_CLASS[trend.direction])}>
        {trend.label}
      </span>
    )}
    {!loading && footer}
  </div>
);
V2StatCard.displayName = "V2StatCard";
