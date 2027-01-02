import * as React from "react";
import { V2Text } from "@/v2/shared/components/atoms";
import { weekdayOf } from "../../../domain/attendance.rules";
import type { AttendanceMember } from "../../../domain/attendance.types";
import { useAttendanceText } from "../../../hooks/useAttendanceText";
import {
  AttendanceCellEditor,
  AttendanceLegend,
  type CellValue,
} from "../../molecules/cell-editor";
import { AttendanceDayCell } from "./AttendanceDayCell";

/** Thứ 2 đứng đầu tuần. */
const WEEKDAYS = [1, 2, 3, 4, 5, 6, 0];

export interface AttendanceMemberMonthProps {
  period: string;
  days: number;
  member: AttendanceMember;
  editable: boolean;
  saving: boolean;
  onSave: (day: number, value: CellValue) => void;
}

/** Lịch tháng của một nhân viên; chọn ngày rồi chấm ngay bên dưới. */
export function AttendanceMemberMonth({
  period,
  days,
  member,
  editable,
  saving,
  onSave,
}: AttendanceMemberMonthProps) {
  const a = useAttendanceText();
  const [day, setDay] = React.useState<number | null>(null);
  const byDay = new Map(member.cells.map((cell) => [cell.day, cell]));
  const cell = day === null ? undefined : byDay.get(day);
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-7 gap-1">
        {WEEKDAYS.map((weekday) => (
          <V2Text
            key={weekday}
            as="span"
            variant="helper"
            color="muted"
            className="text-center"
          >
            {a(`grid.weekdays.d${weekday}`)}
          </V2Text>
        ))}
        {Array.from({ length: days }, (_, index) => index + 1).map((d) => (
          <AttendanceDayCell
            key={d}
            showDay
            period={period}
            day={d}
            member={member}
            cell={byDay.get(d)}
            editable={editable}
            active={day === d}
            onClick={() => setDay(d)}
            style={
              d === 1
                ? {
                    gridColumnStart: WEEKDAYS.indexOf(weekdayOf(period, 1)) + 1,
                  }
                : undefined
            }
          />
        ))}
      </div>
      {editable &&
        (day === null ? (
          <V2Text as="p" variant="body-sm" color="muted">
            {a("editor.pickDay")}
          </V2Text>
        ) : (
          <section className="space-y-2">
            <V2Text as="h3" variant="section-title">
              {a("editor.title", { name: member.fullName, day })}
            </V2Text>
            <AttendanceCellEditor
              key={`${day}-${cell?.code}-${cell?.overtimeHours}`}
              cell={cell}
              saving={saving}
              onSave={(value) => onSave(day, value)}
            />
          </section>
        ))}
      <AttendanceLegend />
    </div>
  );
}
