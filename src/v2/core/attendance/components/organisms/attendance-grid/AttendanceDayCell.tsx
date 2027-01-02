import * as React from "react";
import { V2Button, V2Text } from "@/v2/shared/components/atoms";
import { V2_TONE_SOFT_CLASS } from "@/v2/shared/constants/v2Tone";
import { cn } from "@/v2/shared/utils/cn";
import {
  CODE_TONE,
  cellText,
  isOutsideEmployment,
} from "../../../domain/attendance.rules";
import type {
  AttendanceCell,
  AttendanceMember,
} from "../../../domain/attendance.types";
import { useAttendanceText } from "../../../hooks/useAttendanceText";

export interface AttendanceDayCellProps extends Omit<
  React.ComponentPropsWithoutRef<typeof V2Button>,
  "children"
> {
  period: string;
  day: number;
  member: AttendanceMember;
  cell?: AttendanceCell;
  editable: boolean;
  active?: boolean;
  /** Hiện thêm số ngày (lịch tháng trên điện thoại). */
  showDay?: boolean;
}

/** Ô công của một ngày. Ngày đã chấm ở chi nhánh khác chỉ xem. */
export const AttendanceDayCell = React.forwardRef<
  HTMLButtonElement,
  AttendanceDayCellProps
>(function AttendanceDayCell(
  {
    period,
    day,
    member,
    cell,
    editable,
    active = false,
    showDay = false,
    className,
    ...rest
  },
  ref,
) {
  const a = useAttendanceText();
  const outside = isOutsideEmployment(period, day, member);
  const hint = cell?.elsewhere
    ? a("grid.elsewhere", { branch: cell.elsewhere })
    : outside
      ? a("grid.outside")
      : undefined;
  const value = cell ? cellText(cell) : "";
  return (
    <V2Button
      ref={ref}
      variant="ghost"
      disabled={!editable || Boolean(cell?.elsewhere)}
      title={hint}
      aria-label={[
        a("grid.cell", {
          name: member.fullName,
          day,
          value: value || a("grid.blank"),
        }),
        hint,
      ]
        .filter(Boolean)
        .join(". ")}
      className={cn(
        "h-8 w-full min-w-0 rounded px-0 text-xs font-semibold tabular-nums disabled:opacity-100",
        cell && !cell.elsewhere && V2_TONE_SOFT_CLASS[CODE_TONE[cell.code]],
        cell?.elsewhere &&
          "border border-dashed border-muted-foreground font-normal italic text-muted-foreground",
        !cell && outside && "bg-muted",
        active && "border-2 border-primary",
        showDay && "h-12 flex-col gap-0",
        className,
      )}
      {...rest}
    >
      {showDay && (
        <V2Text
          as="span"
          variant="body-sm"
          color="muted"
          className="text-[11px] font-normal"
        >
          {day}
        </V2Text>
      )}
      <V2Text as="span" variant="body-sm" color="inherit">
        {value || (showDay ? "·" : "")}
      </V2Text>
    </V2Button>
  );
});
