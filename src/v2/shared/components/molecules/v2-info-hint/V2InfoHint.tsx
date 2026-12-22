import * as React from "react";
import { useViewport } from "@/v2/shared/hooks/useViewport";
import { cn } from "@/v2/shared/utils/cn";
import { V2Button } from "../../atoms/v2-button";
import { AlertCircle, V2Icon } from "../../atoms/v2-icon";
import { V2Tooltip } from "../../atoms/v2-tooltip";
import { V2Popover } from "../v2-popover";
import type { V2InfoHintProps } from "./V2InfoHint.type";

/**
 * Icon chấm than mang mô tả phụ của một ô nhập.
 * Desktop: hover hoặc focus hiện tooltip. Mobile: chạm hiện popover.
 */
export const V2InfoHint: React.FC<V2InfoHintProps> = ({
  content,
  ariaLabel,
  title,
  icon = AlertCircle,
  size = 14,
  className,
  "data-testid": testId = "v2-info-hint",
}) => {
  const { isMobile } = useViewport();
  const trigger = (
    <V2Button
      type="button"
      variant="ghost"
      aria-label={ariaLabel}
      data-testid={testId}
      className={cn(
        "h-6 w-6 shrink-0 rounded-full p-0 text-muted-foreground hover:text-foreground",
        className,
      )}
    >
      <V2Icon icon={icon} size={size} aria-hidden />
    </V2Button>
  );

  if (isMobile) {
    return (
      <V2Popover trigger={trigger} title={title} content={content} side="top" />
    );
  }
  return (
    <V2Tooltip content={content} delayDuration={100}>
      {trigger}
    </V2Tooltip>
  );
};
V2InfoHint.displayName = "V2InfoHint";
