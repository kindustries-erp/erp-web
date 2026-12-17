import * as React from "react";
import { cn } from "@/v2/shared/utils/cn";

export interface V2OverviewCardProps extends React.HTMLAttributes<HTMLElement> {
  as?: "section" | "div" | "article";
  padding?: "sm" | "md" | "lg";
}

const PADDING: Record<NonNullable<V2OverviewCardProps["padding"]>, string> = {
  sm: "p-3.5",
  md: "p-4",
  lg: "p-5",
};

/** Card chuẩn cho trang tổng quan V2: nền surface, bo góc và box-shadow `var(--card-shadow)`. */
export const V2OverviewCard: React.FC<V2OverviewCardProps> = ({
  as: Tag = "section",
  padding = "lg",
  className,
  children,
  ...rest
}) => (
  <Tag
    className={cn(
      "rounded-xl border border-border/60 dark:border-white/[0.06] bg-surface [box-shadow:var(--panel-shadow)] transition-shadow duration-150",
      PADDING[padding],
      className,
    )}
    {...rest}
  >
    {children}
  </Tag>
);
V2OverviewCard.displayName = "V2OverviewCard";
