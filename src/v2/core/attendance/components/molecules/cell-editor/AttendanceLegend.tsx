import { V2Text } from "@/v2/shared/components/atoms";
import { V2_TONE_SOFT_CLASS } from "@/v2/shared/constants/v2Tone";
import { cn } from "@/v2/shared/utils/cn";
import { ATTENDANCE_CODES, CODE_TONE } from "../../../domain/attendance.rules";
import { useAttendanceText } from "../../../hooks/useAttendanceText";

/** Chú thích ký hiệu công. */
export function AttendanceLegend() {
  const a = useAttendanceText();
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
      {ATTENDANCE_CODES.map((code) => (
        <span key={code} className="inline-flex items-center gap-1.5">
          <span
            className={cn(
              "inline-flex h-5 min-w-6 items-center justify-center rounded px-1",
              V2_TONE_SOFT_CLASS[CODE_TONE[code]],
            )}
          >
            <V2Text
              as="span"
              variant="body-sm"
              color="inherit"
              weight="semibold"
            >
              {code}
            </V2Text>
          </span>
          <V2Text as="span" variant="body-sm" color="muted">
            {a(`codes.${code}`)}
          </V2Text>
        </span>
      ))}
    </div>
  );
}
