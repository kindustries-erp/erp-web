import type { AttendanceGrid } from "../../../domain/attendance.types";
import type { CellValue } from "../../molecules/cell-editor";

export interface AttendanceGridViewProps {
  grid: AttendanceGrid;
  /** Được sửa ô: có quyền và bảng chưa chốt. */
  editable: boolean;
  saving: boolean;
  /** `onSaved` chạy khi máy chủ đã nhận, để đóng ô đang sửa. */
  onSaveCell: (
    employeeId: string,
    day: number,
    value: CellValue,
    onSaved: () => void,
  ) => void;
}
