import * as React from "react";
import { cn } from "@/v2/shared/utils/cn";
import { formatDateTimeParts } from "./v2TableDate";

export interface V2TableDateCellProps {
  date: string | number | Date | null | undefined;
  /** Nếu `date` chỉ có ngày (YYYY-MM-DD), lấy giờ:phút từ giá trị này cho dòng phụ. */
  timeFallback?: string | number | Date | null | undefined;
  timeZone?: string;
  className?: string;
}

export const V2TableDateCell = React.memo(function V2TableDateCell({
  date,
  timeFallback,
  timeZone,
  className,
}: V2TableDateCellProps) {
  const parts = formatDateTimeParts(date, timeZone);

  if (!parts) {
    return (
      <span className={cn("w-full text-right text-muted-fg", className)}>
        —
      </span>
    );
  }

  const time =
    parts.time ??
    (timeFallback
      ? formatDateTimeParts(timeFallback, timeZone)?.time
      : undefined);

  return (
    <div
      className={cn(
        "flex w-full flex-col items-end text-right leading-tight tabular-nums",
        className,
      )}
    >
      <span className="text-xs text-foreground">{parts.date}</span>
      {time && <span className="text-[10px] text-muted-fg">{time}</span>}
    </div>
  );
});
