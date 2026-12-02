import { V2Badge, V2Text } from "@/v2/shared/components";
import { cn } from "@/v2/shared/utils/cn";
import { formatMargin, marginBandClass } from "./garageCaseMargin.helper";

export interface GarageCaseMarginBadgeProps {
  /** Null khi chưa có doanh thu. */
  margin: number | null;
}

export function GarageCaseMarginBadge({ margin }: GarageCaseMarginBadgeProps) {
  if (margin === null || !Number.isFinite(margin)) {
    return (
      <V2Text as="span" variant="caption" color="muted">
        —
      </V2Text>
    );
  }
  return (
    <V2Badge
      variant="outline"
      size="xs"
      className={cn("font-mono tabular-nums", marginBandClass(margin))}
    >
      {formatMargin(margin)}
    </V2Badge>
  );
}
