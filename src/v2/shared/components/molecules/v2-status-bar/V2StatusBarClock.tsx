import * as React from "react";
import { V2Icon, Clock } from "@/v2/shared/components/atoms/v2-icon";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";

export const V2StatusBarClock: React.FC<{
  dateText: string;
  timeText: string;
  offsetLabel: string;
  effectiveTimezone: string;
  isSystem: boolean;
  hasTrigger: boolean;
  renderClock?: (clockNode: React.ReactNode) => React.ReactNode;
}> = ({
  dateText,
  timeText,
  offsetLabel,
  effectiveTimezone,
  isSystem,
  hasTrigger,
  renderClock,
}) => {
  const { t } = useV2Translation();
  const clockTooltip = isSystem
    ? t("v2.statusBar.clockTooltipSystem", {
        defaultValue: "Theo hệ thống: {{tz}} ({{offset}})",
        tz: effectiveTimezone,
        offset: offsetLabel,
      })
    : t("v2.statusBar.clockTooltipCustom", {
        defaultValue: "Múi giờ: {{tz}} ({{offset}})",
        tz: effectiveTimezone,
        offset: offsetLabel,
      });

  const node = (
    <div
      data-testid="status-bar-clock"
      title={clockTooltip}
      role={hasTrigger ? "button" : undefined}
      tabIndex={hasTrigger ? 0 : undefined}
      className={
        hasTrigger
          ? "inline-flex h-5 items-center gap-1.5 opacity-85 hover:opacity-100 hover:text-foreground hover:bg-surface-hover rounded px-1.5 -mx-1 cursor-pointer transition-colors leading-none tabular-nums whitespace-nowrap focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary"
          : "inline-flex h-5 items-center gap-1.5 opacity-85 leading-none tabular-nums whitespace-nowrap"
      }
    >
      <V2Icon icon={Clock} size={11} aria-hidden="true" />
      <V2Text
        as="span"
        variant="caption"
        data-testid="status-bar-date"
        className="hidden sm:inline text-[11px] leading-none text-inherit"
      >
        {dateText} •
      </V2Text>
      <V2Text
        as="span"
        variant="caption"
        data-testid="status-bar-time"
        className="text-[11px] leading-none tabular-nums font-medium text-inherit"
      >
        {timeText}
      </V2Text>
      <V2Text
        as="span"
        variant="caption"
        data-testid="status-bar-timezone"
        className="text-[10px] leading-none tabular-nums opacity-75 text-inherit"
      >
        • {offsetLabel}
      </V2Text>
    </div>
  );

  return <>{renderClock ? renderClock(node) : node}</>;
};
