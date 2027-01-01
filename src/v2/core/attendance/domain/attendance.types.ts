/** X đủ công, N nửa công, P phép, L nghỉ lễ, K không lương, CN nghỉ tuần. */
export type AttendanceCode = "X" | "N" | "P" | "L" | "K" | "CN";
export type SheetStatus = "DRAFT" | "LOCKED";

export interface AttendanceBranch {
  id: string;
  code: string;
  name: string;
}

export interface AttendanceCell {
  day: number;
  code: AttendanceCode;
  overtimeHours: number;
  /** Tên chi nhánh khác đã chấm ngày này: chỉ xem. */
  elsewhere?: string;
}

export interface AttendanceMember {
  employeeId: string;
  employeeCode: string;
  fullName: string;
  employmentType: string | null;
  startDate: string | null;
  leaveDate: string | null;
  cells: AttendanceCell[];
  totals: {
    work: number;
    paidLeave: number;
    holiday: number;
    unpaid: number;
    overtime: { weekday: number; restDay: number; holiday: number };
    overtimeTotal: number;
  };
  /** Số ngày phải đi làm mà chưa chấm. */
  missing: number;
}

export interface AttendanceTotalsSummary {
  work: number;
  unpaid: number;
  overtime: number;
  missing: number;
}

export interface AttendanceGrid {
  period: string;
  branch: AttendanceBranch;
  sheetId: string | null;
  status: SheetStatus;
  lockedAt: string | null;
  days: number;
  standardDays: number;
  /** Số ngày Thứ 2 đến Thứ 7 của tháng theo lịch. */
  calendarDays: number;
  members: AttendanceMember[];
  totals: AttendanceTotalsSummary;
}

export interface AttendanceBranchRow extends AttendanceTotalsSummary {
  branch: AttendanceBranch;
  sheetId: string | null;
  status: SheetStatus;
  lockedAt: string | null;
  standardDays: number;
  employeeCount: number;
}

export interface AttendanceOverview {
  period: string;
  employeeTotal: number;
  /** Nhân viên đang làm chưa gán chi nhánh nào. */
  unassigned: number;
  branches: AttendanceBranchRow[];
}

export interface AttendanceCellPatch {
  employeeId: string;
  day: number;
  /** `null`: xóa ô. */
  code: AttendanceCode | null;
  overtimeHours?: number;
}

export interface AttendanceImportIssue {
  row: number;
  column?: string;
  message: string;
}

export interface AttendanceImportResult {
  dryRun: boolean;
  totalRows: number;
  errorCount: number;
  warningCount: number;
  errors: AttendanceImportIssue[];
  warnings: AttendanceImportIssue[];
  employees: number;
  cells: number;
}
