import * as React from "react";
import { EmployeeLink } from "@/v2/core/employees";
import { V2Badge, V2Button, V2Text } from "@/v2/shared/components/atoms";
import { V2BottomSheet } from "@/v2/shared/components/molecules/v2-bottom-sheet";
import { formatDays } from "../../../domain/attendance.rules";
import { useAttendanceText } from "../../../hooks/useAttendanceText";
import { AttendanceMemberMonth } from "./AttendanceMemberMonth";
import type { AttendanceGridViewProps } from "./attendanceGrid.type";

/** Bảng công trên điện thoại: danh sách nhân viên, chạm vào để xem và chấm lịch tháng của người đó. */
export function AttendanceMemberList({
  grid,
  editable,
  saving,
  onSaveCell,
}: AttendanceGridViewProps) {
  const a = useAttendanceText();
  const [openId, setOpenId] = React.useState<string | null>(null);
  const opened = grid.members.find((m) => m.employeeId === openId);
  return (
    <div data-testid="attendance-members">
      <ul className="divide-y divide-border rounded-lg border border-border">
        {grid.members.map((member) => (
          <li key={member.employeeId}>
            <V2Button
              variant="ghost"
              aria-label={a("grid.openMember", { name: member.fullName })}
              onClick={() => setOpenId(member.employeeId)}
              className="h-auto min-h-14 w-full justify-between gap-3 rounded-none px-3 py-2 text-left"
            >
              <span className="min-w-0">
                <V2Text as="span" variant="body-sm" truncate className="block">
                  {member.fullName}
                </V2Text>
                <V2Text
                  as="span"
                  variant="helper"
                  color="muted"
                  className="block"
                >
                  {member.employeeCode}
                  {member.totals.overtimeTotal > 0 &&
                    ` · ${a("fields.overtime")}: ${formatDays(member.totals.overtimeTotal)}`}
                </V2Text>
              </span>
              <span className="flex shrink-0 items-center gap-2">
                {member.missing > 0 && (
                  <V2Badge size="sm" variant="warning">
                    {a("grid.missing", { count: member.missing })}
                  </V2Badge>
                )}
                <V2Text
                  as="span"
                  variant="body-sm"
                  color="inherit"
                  className="text-base font-semibold tabular-nums"
                >
                  {formatDays(member.totals.work)}
                </V2Text>
              </span>
            </V2Button>
          </li>
        ))}
      </ul>
      <V2BottomSheet
        open={Boolean(opened)}
        onOpenChange={(open) => !open && setOpenId(null)}
        title={
          opened && (
            <EmployeeLink
              employeeId={opened.employeeId}
              text={opened.fullName}
              textClassName="text-base"
            />
          )
        }
        subtitle={
          opened && (
            <EmployeeLink
              employeeId={opened.employeeId}
              text={opened.employeeCode}
            />
          )
        }
      >
        {opened && (
          <AttendanceMemberMonth
            key={opened.employeeId}
            period={grid.period}
            days={grid.days}
            member={opened}
            editable={editable}
            saving={saving}
            onSave={(day, value) =>
              onSaveCell(opened.employeeId, day, value, () => undefined)
            }
          />
        )}
      </V2BottomSheet>
    </div>
  );
}
