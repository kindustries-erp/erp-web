import * as React from "react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";

export type AttendanceText = (
  key: string,
  options?: Record<string, unknown>,
) => string;

/** Chữ của họ chấm công: khóa ngắn, tự thêm `v2.attendance.`. */
export function useAttendanceText(): AttendanceText {
  const { t } = useV2Translation();
  return React.useCallback(
    (key, options) => t(`v2.attendance.${key}`, options),
    [t],
  );
}
