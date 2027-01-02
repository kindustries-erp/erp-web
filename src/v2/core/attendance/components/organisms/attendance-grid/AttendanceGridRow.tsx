import * as React from "react";
import { EmployeeLink } from "@/v2/core/employees";
import { V2Popover } from "@/v2/shared/components/molecules/v2-popover";
import { cn } from "@/v2/shared/utils/cn";
import { formatDays, weekdayOf } from "../../../domain/attendance.rules";
import type { AttendanceMember } from "../../../domain/attendance.types";
import { useAttendanceText } from "../../../hooks/useAttendanceText";
import {
  AttendanceCellEditor,
  type CellValue,
} from "../../molecules/cell-editor";
import { AttendanceDayCell } from "./AttendanceDayCell";

export const TOTAL_CLASS =
  "border-b border-border px-2 text-right text-sm tabular-nums";

export interface AttendanceGridRowProps {
  period: string;
  days: number;
  member: AttendanceMember;
  editable: boolean;
  saving: boolean;
  /** Ngày đang sửa của hàng này. */
  activeDay: number | null;
  onActivate: (employeeId: string, day: number | null) => void;
  onSave: (employeeId: string, day: number, value: CellValue) => void;
}

/** Một nhân viên. Bọc memo để mở một ô không vẽ lại cả lưới. */
export const AttendanceGridRow = React.memo(function AttendanceGridRow({
  period,
  days,
  member,
  editable,
  saving,
  activeDay,
  onActivate,
  onSave,
}: AttendanceGridRowProps) {
  const a = useAttendanceText();
  const byDay = new Map(member.cells.map((cell) => [cell.day, cell]));
  const { totals } = member;
  return (
    <tr>
      <th
        scope="row"
        className="sticky left-0 z-10 border-b border-r border-border bg-background px-3 py-1 text-left font-normal"
      >
        <EmployeeLink
          employeeId={member.employeeId}
          text={member.fullName}
          className="w-44 text-sm"
        />
        <EmployeeLink
          employeeId={member.employeeId}
          text={member.employeeCode}
          className="w-44 text-xs text-muted-foreground"
          textClassName="text-xs font-normal"
        />
      </th>
      <td className={cn(TOTAL_CLASS, "font-semibold")}>
        {formatDays(totals.work)}
      </td>
      <td className={TOTAL_CLASS}>
        {formatDays(totals.paidLeave + totals.holiday)}
      </td>
      <td className={TOTAL_CLASS}>{formatDays(totals.unpaid)}</td>
      <td className={TOTAL_CLASS}>{formatDays(totals.overtimeTotal)}</td>
      <td
        className={cn(
          TOTAL_CLASS,
          member.missing > 0 && "font-semibold text-destructive",
        )}
      >
        {formatDays(member.missing)}
      </td>
      {Array.from({ length: days }, (_, index) => index + 1).map((day) => {
        const cell = byDay.get(day);
        const button = (
          <AttendanceDayCell
            period={period}
            day={day}
            member={member}
            cell={cell}
            editable={editable}
            active={activeDay === day}
            onClick={
              activeDay === day
                ? undefined
                : () => onActivate(member.employeeId, day)
            }
          />
        );
        return (
          <td
            key={day}
            className={cn(
              "border-b border-border p-0.5",
              weekdayOf(period, day) === 0 && "bg-muted",
            )}
          >
            {activeDay === day ? (
              <V2Popover
                open
                onOpenChange={(open) =>
                  !open && onActivate(member.employeeId, null)
                }
                trigger={button}
                triggerClassName="w-full"
                className="w-72"
                title={a("editor.title", { name: member.fullName, day })}
                content={
                  <AttendanceCellEditor
                    cell={cell}
                    saving={saving}
                    onSave={(value) => onSave(member.employeeId, day, value)}
                  />
                }
              />
            ) : (
              button
            )}
          </td>
        );
      })}
    </tr>
  );
});
