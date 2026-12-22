import * as React from "react";
import { cn } from "@/v2/shared/utils/cn";
import { formatDateTimeParts } from "./v2TableDate";

export interface V2TableDateCellProps {
  date: string | number | Date | null | undefined;
  /** Nếu `date` chỉ có ngày (YYYY-MM-DD), lấy giờ:phút từ giá trị này cho dòng phụ. */
  timeFallback?: string | number | Date | null | undefined;
  timeZone?: string;
  /** Ngày và giờ trên cùng một dòng (`07/12/2026 15:04`); mặc định giờ nằm dòng dưới. */
  inline?: boolean;
  className?: string;
}

export const V2TableDateCell = React.memo(function V2TableDateCell({
  date,
  timeFallback,
  timeZone,
  inline = false,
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

  if (inline) {
    return (
      <span
        className={cn(
          "w-full whitespace-nowrap text-right text-xs tabular-nums text-foreground",
          className,
        )}
      >
        {parts.date}
        {time && <span className="text-muted-fg"> {time}</span>}
      </span>
    );
  }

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
