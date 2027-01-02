import * as React from "react";
import { attendanceApi } from "../../../api/attendanceApi";
import {
  useAttendanceAction,
  useAttendanceGridQuery,
} from "../../../api/attendanceQueries";
import type { AttendanceCellPatch } from "../../../domain/attendance.types";
import type { CellValue } from "../../molecules/cell-editor";

/** Dữ liệu và thao tác của một bảng công. */
export function useAttendanceSheetPanel(
  period: string,
  branchId: string | null,
) {
  const query = useAttendanceGridQuery(period, branchId);
  const [dialog, setDialog] = React.useState<
    "import" | "lock" | "reopen" | null
  >(null);
  const close = React.useCallback(() => setDialog(null), []);
  const sheet = { period, branchId: branchId ?? "" };

  const save = useAttendanceAction(
    (cell: AttendanceCellPatch) => attendanceApi.saveCells(sheet, [cell]),
    null,
  );
  const standardDays = useAttendanceAction(
    (value: number) => attendanceApi.setStandardDays(sheet, value),
    "standardDays",
  );
  const lock = useAttendanceAction(
    () => attendanceApi.lock(sheet),
    "locked",
    close,
  );
  const reopen = useAttendanceAction(
    (reason: string) => attendanceApi.reopen(query.data!.sheetId!, reason),
    "reopened",
    close,
  );

  const { mutate } = save;
  const saveCell = React.useCallback(
    (employeeId: string, day: number, value: CellValue, onSaved: () => void) =>
      mutate(
        {
          employeeId,
          day,
          code: value?.code ?? null,
          ...(value ? { overtimeHours: value.overtimeHours } : {}),
        },
        { onSuccess: onSaved },
      ),
    [mutate],
  );

  return {
    grid: query.data,
    loading: query.isLoading,
    dialog,
    setDialog,
    close,
    saveCell,
    saving: save.isPending,
    standardDays,
    lock,
    reopen,
  };
}
