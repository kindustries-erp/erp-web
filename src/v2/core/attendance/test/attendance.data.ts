import type {
  AttendanceCell,
  AttendanceGrid,
  AttendanceMember,
  AttendanceOverview,
} from "../domain/attendance.types";

export const PERIOD = "2027-01";

const member = (
  id: string,
  fullName: string,
  cells: AttendanceCell[],
  missing: number,
): AttendanceMember => ({
  employeeId: id,
  employeeCode: id.toUpperCase(),
  fullName,
  employmentType: null,
  startDate: null,
  leaveDate: null,
  cells,
  totals: {
    work: cells.filter((c) => c.code === "X" && !c.elsewhere).length,
    paidLeave: 0,
    holiday: cells.filter((c) => c.code === "L").length,
    unpaid: 0,
    overtime: { weekday: 2, restDay: 0, holiday: 0 },
    overtimeTotal: cells.reduce((sum, c) => sum + c.overtimeHours, 0),
  },
  missing,
});

export const sampleGrid = (
  over: Partial<AttendanceGrid> = {},
): AttendanceGrid => ({
  period: PERIOD,
  branch: { id: "dt", code: "ĐT", name: "Đào Trí" },
  sheetId: "s1",
  status: "DRAFT",
  lockedAt: null,
  days: 31,
  standardDays: 26,
  calendarDays: 26,
  members: [
    member(
      "nv1",
      "Nguyễn Văn An",
      [
        { day: 1, code: "L", overtimeHours: 0 },
        { day: 2, code: "X", overtimeHours: 2 },
      ],
      24,
    ),
    member(
      "nv2",
      "Trần Thị Bình",
      [{ day: 2, code: "X", overtimeHours: 0, elsewhere: "Lê Văn Lương" }],
      25,
    ),
  ],
  totals: { work: 1, unpaid: 0, overtime: 2, missing: 49 },
  ...over,
});

export const sampleOverview = (): AttendanceOverview => ({
  period: PERIOD,
  employeeTotal: 3,
  unassigned: 1,
  branches: [
    {
      branch: { id: "pq", code: "PQ", name: "Phổ Quang" },
      sheetId: null,
      status: "DRAFT",
      lockedAt: null,
      standardDays: 26,
      employeeCount: 0,
      work: 0,
      unpaid: 0,
      overtime: 0,
      missing: 0,
    },
    {
      branch: { id: "dt", code: "ĐT", name: "Đào Trí" },
      sheetId: "s1",
      status: "LOCKED",
      lockedAt: null,
      standardDays: 26,
      employeeCount: 2,
      work: 1,
      unpaid: 0,
      overtime: 2,
      missing: 49,
    },
  ],
});
