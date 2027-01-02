import * as React from "react";
import { cn } from "@/v2/shared/utils/cn";
import type {
  ProcessGuideRect,
  ProcessGuideShotView,
} from "../../processGuideView.type";

export interface ProcessGuideShotProps {
  shot: ProcessGuideShotView;
  /** Hiện cả màn hình thay vì vùng cắt quanh chỗ bấm. */
  full?: boolean;
  /** Số thao tác đang xem: khung đó nổi lên, khung khác mờ đi. */
  active?: number;
  className?: string;
}

const percent = (value: number) => `${(value * 100).toFixed(3)}%`;

/** Ảnh màn hình có khung và số ở từng chỗ bấm; số khớp thứ tự thao tác của bước. */
export const ProcessGuideShot: React.FC<ProcessGuideShotProps> = ({
  shot,
  full = false,
  active,
  className,
}) => {
  const [x, y, width, height]: ProcessGuideRect = full
    ? [0, 0, shot.width, shot.height]
    : shot.crop;
  return (
    <div
      className={cn(
        "relative w-full overflow-hidden rounded-md border border-border bg-muted",
        className,
      )}
      style={{ aspectRatio: `${width} / ${height}` }}
    >
      <img
        src={shot.src}
        alt={shot.alt}
        loading={active ? "eager" : "lazy"}
        decoding={active ? "sync" : "async"}
        className="absolute max-w-none"
        style={{
          width: percent(shot.width / width),
          left: percent(-x / width),
          top: percent(-y / height),
        }}
      />
      {shot.marks.map(
        (mark, i) =>
          mark && (
            <div
              key={shot.first + i}
              aria-hidden="true"
              data-testid="process-guide-mark"
              aria-current={active === shot.first + i || undefined}
              className={cn(
                "absolute rounded-md ring-2 ring-orange-600 transition-opacity",
                active === shot.first + i && "ring-4",
                active && active !== shot.first + i && "opacity-35",
              )}
              style={{
                left: percent((mark[0] - x) / width),
                top: percent((mark[1] - y) / height),
                width: percent(mark[2] / width),
                height: percent(mark[3] / height),
              }}
            >
              <div className="absolute -left-4 -top-4 grid h-5 w-5 place-items-center rounded-full bg-orange-600 text-xs font-semibold text-white">
                {shot.first + i}
              </div>
            </div>
          ),
      )}
    </div>
  );
};
ProcessGuideShot.displayName = "ProcessGuideShot";
