import * as React from "react";
import type { LucideIcon } from "lucide-react";

import {
  V2_TONE_SOFT_CLASS,
  V2_TONE_SOLID_CLASS,
  V2_TONE_TEXT_CLASS,
  V2Tone,
} from "@/v2/shared/constants/v2Tone";
import { cn } from "@/v2/shared/utils/cn";
import { V2Icon } from "../../atoms/v2-icon";
import { V2Text } from "../../atoms/v2-text";
import { V2SectionStatus } from "./V2SectionNav.type";

interface V2SectionNavMarkerProps {
  /** Số thứ tự 1-based, dùng làm fallback khi không truyền `icon`. */
  index: number;
  icon?: LucideIcon | React.ReactNode;
  status?: V2SectionStatus;
  /** Tỉ lệ ô bắt buộc đã điền (0–1), vẽ thành vòng tiến độ khi nhóm chưa đủ. */
  progress?: number;
  current: boolean;
}

const BASE =
  "relative inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full font-mono text-[9px] font-semibold leading-none";
const POP = "motion-safe:animate-v2-pop";
const R = 8.5;
const C = 2 * Math.PI * R;

/** Vòng tiến độ SVG: nền vòng nhạt + cung theo `value` (màu theo `currentColor`). */
const Ring: React.FC<{ value: number; dashed: boolean; tone: V2Tone }> = ({
  value,
  dashed,
  tone,
}) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 20 20"
    className="absolute inset-0 -rotate-90"
  >
    <circle
      cx="10"
      cy="10"
      r={R}
      fill="none"
      strokeWidth="1.5"
      strokeDasharray={dashed ? "2 2" : undefined}
      className="stroke-border"
    />
    {value > 0 && (
      <circle
        cx="10"
        cy="10"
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

function renderGlyph(
  icon: LucideIcon | React.ReactNode | undefined,
  fallback: string,
) {
  if (icon) {
    if (React.isValidElement(icon)) {
      return (
        <span
          data-section-nav-icon
          className="relative inline-flex items-center justify-center"
        >
          {icon}
        </span>
      );
    }
    return (
      <V2Icon
        icon={icon as LucideIcon}
        size={11}
        data-section-nav-icon
        className="relative"
      />
    );
  }
  return (
    <V2Text
      as="span"
      variant="numeric"
      color="inherit"
      className="relative text-[9px] leading-none"
    >
      {fallback}
    </V2Text>
  );
}

/**
 * Vòng đầu mỗi mục: ưu tiên hiện `icon` bên trong vòng trạng thái (đã có, lỗi, tiến độ, trống);
 * nếu không truyền `icon` thì fallback về số thứ tự (`01`, `02`...) hoặc `!`.
 */
export const V2SectionNavMarker: React.FC<V2SectionNavMarkerProps> = ({
  index,
  icon,
  status,
  progress,
  current,
}) => {
  const num = String(index).padStart(2, "0");
  if (status === V2SectionStatus.COMPLETE)
    return (
      <span
        aria-hidden="true"
        data-status={status}
        className={cn(BASE, POP, V2_TONE_SOLID_CLASS[V2Tone.SUCCESS])}
      >
        {renderGlyph(icon, num)}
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
        {renderGlyph(icon, "!")}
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
      {renderGlyph(icon, num)}
    </span>
  );
};
V2SectionNavMarker.displayName = "V2SectionNavMarker";
