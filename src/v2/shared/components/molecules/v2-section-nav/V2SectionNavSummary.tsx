import * as React from "react";

import { V2_TONE_SOFT_CLASS, V2Tone } from "@/v2/shared/constants/v2Tone";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import { V2Badge } from "../../atoms/v2-badge";
import { V2Button } from "../../atoms/v2-button";
import { V2SectionStatus, type V2SectionNavItem } from "./V2SectionNav.type";

interface V2SectionNavSummaryProps {
  items: V2SectionNavItem[];
  onJump: (key: string) => void;
}

/**
 * Ô tổng kết cuối thanh: có lỗi thì là nút "N lỗi" (bấm cuộn tới nhóm lỗi đầu tiên),
 * không lỗi thì là badge "đã có/tổng". Mục không có `status` không được tính; không mục nào có thì ẩn.
 */
export const V2SectionNavSummary: React.FC<V2SectionNavSummaryProps> = ({
  items,
  onJump,
}) => {
  const { t } = useV2Translation();
  const tracked = items.filter((i) => i.status);
  if (!tracked.length) return null;
  const errors = tracked.filter((i) => i.status === V2SectionStatus.ERROR);
  const done = tracked.filter(
    (i) => i.status === V2SectionStatus.COMPLETE,
  ).length;

  if (errors.length)
    return (
      <V2Button
        type="button"
        variant="ghost"
        size="sm"
        data-testid="v2-section-nav-summary"
        data-kind="errors"
        aria-label={t("v2.sectionNav.summary.errorsAria", {
          count: errors.length,
        })}
        onClick={() => onJump(errors[0].key)}
        className={cn(
          "h-7 shrink-0 rounded-md border px-2 text-[11px] font-semibold max-sm:min-h-11",
          V2_TONE_SOFT_CLASS[V2Tone.DANGER],
          "hover:brightness-95 focus-visible:ring-2 focus-visible:ring-ring",
        )}
      >
        {t("v2.sectionNav.summary.errors", { count: errors.length })}
      </V2Button>
    );

  return (
    <V2Badge
      variant={done === tracked.length ? "success" : "outline"}
      size="sm"
      data-testid="v2-section-nav-summary"
      data-kind="done"
      aria-label={t("v2.sectionNav.summary.doneAria", {
        done,
        total: tracked.length,
      })}
      className={cn(
        "h-7 shrink-0 rounded-md px-2 py-0 font-mono tabular-nums",
        done !== tracked.length && "text-muted-foreground",
      )}
    >
      {t("v2.sectionNav.summary.done", { done, total: tracked.length })}
    </V2Badge>
  );
};
V2SectionNavSummary.displayName = "V2SectionNavSummary";
