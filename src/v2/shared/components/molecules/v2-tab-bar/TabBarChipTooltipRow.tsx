import * as React from "react";
import { V2Stack, V2Text } from "@/v2/shared/components/atoms";
import { cn } from "@/v2/shared/utils/cn";
import type { V2TabTooltipRow, V2TabTooltipTone } from "./V2TabBar.type";

const TEXT =
  "text-[length:calc(14px*var(--app-font-scale,1))] leading-[calc(21px*var(--app-font-scale,1))]";

/** Màu từng tone theo nền tooltip (sáng ở Light theme, tối ở Dark theme). */
const TONE: Record<V2TabTooltipTone, { text: string; bar: string }> = {
  neutral: {
    text: "text-slate-600 dark:text-slate-300",
    bar: "bg-slate-500 dark:bg-slate-300",
  },
  success: {
    text: "text-emerald-600 dark:text-emerald-400",
    bar: "bg-emerald-500 dark:bg-emerald-400",
  },
  warning: {
    text: "text-amber-600 dark:text-amber-300",
    bar: "bg-amber-500 dark:bg-amber-300",
  },
  orange: {
    text: "text-orange-600 dark:text-orange-400",
    bar: "bg-orange-500 dark:bg-orange-400",
  },
  danger: {
    text: "text-rose-600 dark:text-rose-400",
    bar: "bg-rose-500 dark:bg-rose-400",
  },
};

/** Thanh ngang mini: một hoặc nhiều phần, mỗi phần rộng theo tỷ lệ 0–100. */
const Bar: React.FC<{ parts: NonNullable<V2TabTooltipRow["segments"]> }> = ({
  parts,
}) => (
  <span
    aria-hidden="true"
    data-testid="chip-tooltip-bar"
    className="flex h-1 w-full gap-px overflow-hidden rounded-full bg-black/10 dark:bg-white/15"
  >
    {parts.map((part, idx) => (
      <span
        key={idx}
        className={cn("h-full", TONE[part.tone].bar)}
        style={{ width: `${Math.min(100, Math.max(0, part.share))}%` }}
      />
    ))}
  </span>
);

/** Một dòng tooltip: icon hoặc chấm màu, nhãn, số và thanh mini; không có số thì là tiêu đề nhóm. */
export const TabBarChipTooltipRow: React.FC<{
  row: V2TabTooltipRow;
  /** Dòng đầu: đã có đường kẻ của tiêu đề tooltip, không vẽ thêm. */
  first?: boolean;
}> = ({ row, first }) => {
  const tone = row.tone ?? "neutral";
  const Icon = row.icon;
  const isHeading = row.value === undefined && !row.segments;
  const parts =
    row.segments ??
    (row.share === undefined ? null : [{ share: row.share, tone }]);

  if (isHeading) {
    return (
      <V2Text
        as="span"
        variant="tab-pill"
        color="inherit"
        className={cn(
          TEXT,
          "font-bold",
          !first &&
            "mt-1.5 border-t border-[color:var(--tooltip-border,var(--border))] pt-1.5",
        )}
      >
        {row.label}
      </V2Text>
    );
  }

  return (
    <V2Stack gap="none" className="py-0.5">
      <div className="flex items-center justify-between gap-6">
        <div className="flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className={cn("flex w-3.5 justify-center", TONE[tone].text)}
          >
            {Icon ? (
              <Icon className="h-3.5 w-3.5" />
            ) : (
              <span
                className={cn("h-1.5 w-1.5 rounded-full", TONE[tone].bar)}
              />
            )}
          </span>
          <V2Text
            as="span"
            variant="tab-pill"
            color="inherit"
            className={`${TEXT} font-normal opacity-80`}
          >
            {row.label ? `${row.label}:` : null}
          </V2Text>
        </div>
        <V2Text
          as="span"
          variant="tab-pill"
          color="inherit"
          className={`${TEXT} ml-auto tabular-nums`}
        >
          {row.value}
        </V2Text>
      </div>
      {parts && (
        <div className="pl-5">
          <Bar parts={parts} />
        </div>
      )}
    </V2Stack>
  );
};

TabBarChipTooltipRow.displayName = "TabBarChipTooltipRow";
