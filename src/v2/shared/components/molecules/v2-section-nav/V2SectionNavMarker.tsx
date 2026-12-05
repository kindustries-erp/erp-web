import * as React from "react";
import { Check } from "lucide-react";

import {
  V2_TONE_SOFT_CLASS,
  V2_TONE_SOLID_CLASS,
  V2_TONE_TEXT_CLASS,
  V2Tone,
} from "@/v2/shared/constants/v2Tone";
import { cn } from "@/v2/shared/utils/cn";
import { V2Text } from "../../atoms/v2-text";
import { V2SectionStatus } from "./V2SectionNav.type";

interface V2SectionNavMarkerProps {
  /** Số thứ tự 1-based, hiện khi nhóm chưa có hoặc chưa đủ thông tin. */
  index: number;
  status?: V2SectionStatus;
  /** Tỉ lệ ô bắt buộc đã điền (0–1), vẽ thành vòng tiến độ khi nhóm chưa đủ. */
  progress?: number;
  current: boolean;
}

const BASE =
  "relative inline-flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full font-mono text-[9px] font-semibold leading-none";
const POP = "motion-safe:animate-v2-pop";
const R = 7.5;
const C = 2 * Math.PI * R;

/** Vòng tiến độ SVG: nền vòng nhạt + cung theo `value` (màu theo `currentColor`). */
const Ring: React.FC<{ value: number; dashed: boolean; tone: V2Tone }> = ({
  value,
  dashed,
  tone,
}) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 18 18"
    className="absolute inset-0 -rotate-90"
  >
    <circle
      cx="9"
      cy="9"
      r={R}
      fill="none"
      strokeWidth="1.5"
      strokeDasharray={dashed ? "2 2" : undefined}
      className="stroke-border"
    />
    {value > 0 && (
      <circle
        cx="9"
        cy="9"
        r={R}
        fill="none"
        strokeWidth="2"
        strokeLinecap="round"
        stroke="currentColor"
        strokeDasharray={`${C * value} ${C}`}
        className={cn(
          V2_TONE_TEXT_CLASS[tone],
          "transition-[stroke-dasharray] duration-500 ease-out motion-reduce:transition-none",
        )}
      />
    )}
  </svg>
);

/**
 * Vòng đầu mỗi mục: ✓ (đã có), ! (lỗi), hoặc số thứ tự trong vòng tiến độ (chưa có, chưa đủ).
 * Màu theo tone chung (`v2Tone`) nên trùng màu badge và đổi theo theme.
 * Parent đặt `key` theo trạng thái để vòng "bật" lại mỗi khi trạng thái đổi.
 */
export const V2SectionNavMarker: React.FC<V2SectionNavMarkerProps> = ({
  index,
  status,
  progress,
  current,
}) => {
  if (status === V2SectionStatus.COMPLETE)
    return (
      <span
        aria-hidden="true"
        data-status={status}
        className={cn(BASE, POP, V2_TONE_SOLID_CLASS[V2Tone.SUCCESS])}
      >
        <Check className="h-2.5 w-2.5" strokeWidth={3.5} />
      </span>
    );
  if (status === V2SectionStatus.ERROR)
    return (
      <span
        aria-hidden="true"
        data-status={status}
        className={cn(
          BASE,
          "text-[10px]",
          V2_TONE_SOLID_CLASS[V2Tone.DANGER],
          "motion-safe:[animation:v2-pop_360ms_cubic-bezier(0.34,1.56,0.64,1)_both,v2-ring_700ms_ease-out_2]",
        )}
      >
        !
      </span>
    );

  const partial = status === V2SectionStatus.PARTIAL;
  const value = partial ? Math.min(Math.max(progress ?? 0.5, 0.1), 0.95) : 0;
  return (
    <span
      aria-hidden="true"
      data-status={status ?? "none"}
      data-progress={partial ? value : undefined}
      className={cn(
        BASE,
        POP,
        current && !partial
          ? V2_TONE_SOLID_CLASS[V2Tone.PRIMARY]
          : partial
            ? cn(
                V2_TONE_SOFT_CLASS[V2Tone.WARNING],
                "border-0",
                current && "text-foreground",
              )
            : "text-muted-foreground",
      )}
    >
      {!(current && !partial) && (
        <Ring
          value={value}
          dashed={status === V2SectionStatus.EMPTY}
          tone={V2Tone.WARNING}
        />
      )}
      <V2Text
        as="span"
        variant="numeric"
        color="inherit"
        className="relative text-[9px] leading-none"
      >
        {String(index).padStart(2, "0")}
      </V2Text>
    </span>
  );
};
V2SectionNavMarker.displayName = "V2SectionNavMarker";
