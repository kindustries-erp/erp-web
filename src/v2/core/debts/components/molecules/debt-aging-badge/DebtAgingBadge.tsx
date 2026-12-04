import * as React from "react";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { cn } from "@/v2/shared/utils/cn";
import { debtAgingToneOfDays } from "../../../domain/rules/debtAging.rule";
import { DEBT_TONE_BG, DEBT_TONE_TEXT } from "../../debtTone.styles";

export interface DebtAgingBadgeProps {
  /** Tuổi nợ (ngày) */
  days: number | null | undefined;
  className?: string;
}

/** Số ngày tuổi nợ, màu theo nhóm 0–30 / 31–60 / 61–90 / > 90. */
export const DebtAgingBadge: React.FC<DebtAgingBadgeProps> = ({
  days,
  className,
}) => {
  if (days == null || !Number.isFinite(days)) {
    return (
      <V2Text as="span" color="muted">
        —
      </V2Text>
    );
  }
  const tone = debtAgingToneOfDays(days);
  return (
    <V2Text
      as="span"
      variant="body-sm"
      data-testid="debt-aging-badge"
      data-tone={tone}
      className={cn(
        "inline-flex min-w-10 justify-center rounded px-1.5 py-0.5 text-xs font-medium tabular-nums",
        DEBT_TONE_BG[tone],
        DEBT_TONE_TEXT[tone],
        className,
      )}
    >
      {Math.max(0, Math.floor(days))}
    </V2Text>
  );
};
