import * as React from "react";
import { V2Text } from "@/v2/shared/components/atoms";
import { cn } from "@/v2/shared/utils/cn";
import {
  formatDays,
  monthLabel,
  weekdayOf,
} from "../../../domain/attendance.rules";
import { useAttendanceText } from "../../../hooks/useAttendanceText";
import type { CellValue } from "../../molecules/cell-editor";
import { AttendanceGridRow, TOTAL_CLASS } from "./AttendanceGridRow";
import type { AttendanceGridViewProps } from "./attendanceGrid.type";

const HEAD = "sticky top-0 z-20 border-b border-border bg-muted text-xs";
const FOOT = "sticky bottom-0 bg-muted font-semibold";

/** Lưới công máy tính: mỗi nhân viên một hàng, mỗi ngày một cột; cột tên, tiêu đề và hàng tổng đứng yên khi cuộn. */
export function AttendanceGridTable({
  grid,
  editable,
  saving,
  onSaveCell,
}: AttendanceGridViewProps) {
  const a = useAttendanceText();
  const [active, setActive] = React.useState<{
    employeeId: string;
    day: number;
  } | null>(null);
  const activate = React.useCallback(
    (employeeId: string, day: number | null) =>
      setActive(day === null ? null : { employeeId, day }),
    [],
  );
  const save = React.useCallback(
    (employeeId: string, day: number, value: CellValue) =>
      onSaveCell(employeeId, day, value, () => setActive(null)),
    [onSaveCell],
  );
  const days = Array.from({ length: grid.days }, (_, index) => index + 1);
  const paid = grid.members.reduce(
    (sum, m) => sum + m.totals.paidLeave + m.totals.holiday,
    0,
  );
  const totals = [
    ["work", grid.totals.work],
    ["paid", paid],
    ["unpaid", grid.totals.unpaid],
    ["overtime", grid.totals.overtime],
    ["missing", grid.totals.missing],
  ] as const;

  return (
    <div className="max-h-[calc(100dvh-20rem)] min-h-72 overflow-auto rounded-lg border border-border">
      <table
        aria-label={a("grid.label", { month: monthLabel(grid.period) })}
        className="w-full border-separate border-spacing-0"
        data-testid="attendance-grid"
      >
        <thead>
          <tr>
            <th
              scope="col"
              className={cn(
                HEAD,
                "left-0 z-30 border-r px-3 py-2 text-left font-medium",
              )}
            >
              {a("fields.employee")}
            </th>
            {totals.map(([key]) => (
              <th
                key={key}
                scope="col"
                className={cn(HEAD, "min-w-16 px-2 text-right font-medium")}
              >
                {a(`fields.${key}`)}
              </th>
            ))}
            {days.map((day) => {
              const weekday = weekdayOf(grid.period, day);
              return (
                <th
                  key={day}
                  scope="col"
                  className={cn(
                    HEAD,
                    "min-w-10 py-1 text-center font-medium",
                    weekday === 0 && "text-destructive",
                  )}
                >
                  <V2Text
                    as="span"
                    variant="body-sm"
                    color="inherit"
                    className="block font-normal"
                  >
                    {a(`grid.weekdays.d${weekday}`)}
                  </V2Text>
                  {day}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {grid.members.map((member) => (
            <AttendanceGridRow
              key={member.employeeId}
              period={grid.period}
              days={grid.days}
              member={member}
              editable={editable}
              saving={saving}
              activeDay={
                active?.employeeId === member.employeeId ? active.day : null
              }
              onActivate={activate}
              onSave={save}
            />
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th
              scope="row"
              className={cn(
                FOOT,
                "left-0 z-30 border-r border-border px-3 py-2 text-left text-sm",
              )}
            >
              {a("sheet.summary")}
            </th>
            {totals.map(([key, value]) => (
              <td
                key={key}
                className={cn(TOTAL_CLASS, FOOT, "z-20 border-b-0")}
              >
                {formatDays(value)}
              </td>
            ))}
            <td colSpan={grid.days} className={cn(FOOT, "z-20")} />
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
