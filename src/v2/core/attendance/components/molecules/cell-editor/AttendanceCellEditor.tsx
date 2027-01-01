import * as React from "react";
import { V2Button, V2NumberInput, V2Text } from "@/v2/shared/components/atoms";
import { V2_TONE_SOFT_CLASS } from "@/v2/shared/constants/v2Tone";
import { cn } from "@/v2/shared/utils/cn";
import {
  ATTENDANCE_CODES,
  CODE_TONE,
  MAX_OVERTIME_HOURS,
} from "../../../domain/attendance.rules";
import type {
  AttendanceCell,
  AttendanceCode,
} from "../../../domain/attendance.types";
import { useAttendanceText } from "../../../hooks/useAttendanceText";

/** Giá trị một ô sau khi sửa; `null` là xóa ô. */
export type CellValue = Pick<AttendanceCell, "code" | "overtimeHours"> | null;

export interface AttendanceCellEditorProps {
  cell?: AttendanceCell;
  saving?: boolean;
  onSave: (value: CellValue) => void;
}

/** Chấm một ô: bấm ký hiệu là lưu ngay, giờ tăng ca nhập riêng. */
export function AttendanceCellEditor({
  cell,
  saving = false,
  onSave,
}: AttendanceCellEditorProps) {
  const a = useAttendanceText();
  const [hours, setHours] = React.useState<number | null>(
    cell?.overtimeHours || null,
  );
  const pick = (code: AttendanceCode) =>
    onSave({ code, overtimeHours: hours ?? 0 });

  return (
    <div className="space-y-3" data-testid="attendance-cell-editor">
      <div className="grid grid-cols-3 gap-2">
        {ATTENDANCE_CODES.map((code) => (
          <V2Button
            key={code}
            variant="outline"
            disabled={saving}
            aria-pressed={cell?.code === code}
            onClick={() => pick(code)}
            className={cn(
              "h-auto min-h-11 flex-col gap-0 px-1 py-1.5",
              V2_TONE_SOFT_CLASS[CODE_TONE[code]],
              cell?.code === code && "border-2 border-primary",
            )}
          >
            <V2Text
              as="span"
              variant="body-sm"
              color="inherit"
              className="text-sm font-semibold"
            >
              {code}
            </V2Text>
            <V2Text
              as="span"
              variant="body-sm"
              color="inherit"
              className="text-xs font-normal"
            >
              {a(`codes.${code}`)}
            </V2Text>
          </V2Button>
        ))}
      </div>
      <div className="flex items-end gap-2">
        <div className="min-w-0 flex-1 space-y-1">
          <V2Text as="p" variant="body-sm">
            {a("editor.overtime")}
          </V2Text>
          <V2NumberInput
            aria-label={a("editor.overtime")}
            value={hours}
            onValueChange={setHours}
            decimals={2}
            min={0}
            max={MAX_OVERTIME_HOURS}
            showCalculator={false}
            disabled={saving}
          />
        </div>
        <V2Button
          size="sm"
          disabled={
            !cell || saving || (hours ?? 0) === (cell.overtimeHours ?? 0)
          }
          onClick={() => cell && pick(cell.code)}
        >
          {a("editor.saveOvertime")}
        </V2Button>
      </div>
      {cell ? (
        <V2Button
          size="sm"
          variant="ghost"
          disabled={saving}
          onClick={() => onSave(null)}
        >
          {a("editor.clear")}
        </V2Button>
      ) : (
        <V2Text as="p" variant="helper" color="muted">
          {a("editor.overtimeHint")}
        </V2Text>
      )}
    </div>
  );
}
