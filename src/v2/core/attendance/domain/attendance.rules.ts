import { V2Tone } from "@/v2/shared/constants/v2Tone";
import type { AttendanceCell, AttendanceCode } from "./attendance.types";

/** Tháng đầu tiên có bảng công trên ERP. */
export const FIRST_MONTH = "2027-01";
export const MAX_OVERTIME_HOURS = 24;

export const ATTENDANCE_CODES: readonly AttendanceCode[] = [
  "X",
  "N",
  "P",
  "L",
  "K",
  "CN",
];

/** Màu ô theo ký hiệu, dùng chung cho lưới, nút chọn và chú thích. */
export const CODE_TONE: Record<AttendanceCode, V2Tone> = {
  X: V2Tone.SUCCESS,
  N: V2Tone.WARNING,
  P: V2Tone.PRIMARY,
  L: V2Tone.PRIMARY,
  K: V2Tone.DANGER,
  CN: V2Tone.NEUTRAL,
};

const number = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 2 });
export const formatDays = (value: number | null | undefined): string =>
  value === null || value === undefined ? "—" : number.format(value);

/** Chữ trên ô: `X`, `X+2`. */
export const cellText = (cell: AttendanceCell): string =>
  cell.overtimeHours
    ? `${cell.code}+${number.format(cell.overtimeHours)}`
    : cell.code;

export const monthLabel = (period: string): string => {
  const [year, month] = period.split("-");
  return `${month}/${year}`;
};

const monthOf = (date: Date): string =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;

/** Tháng mở khi URL chưa chọn: tháng này, không sớm hơn tháng đầu tiên. */
export const defaultMonth = (today = new Date()): string => {
  const now = monthOf(today);
  return now < FIRST_MONTH ? FIRST_MONTH : now;
};

/** Bảng công mở được tới tháng sau. */
export const lastMonth = (today = new Date()): string =>
  monthOf(new Date(today.getFullYear(), today.getMonth() + 1, 1));

/** Tháng lấy từ URL; sai dạng hoặc ngoài khoảng thì về tháng mặc định. */
export const readMonth = (raw: string | null, today = new Date()): string =>
  raw &&
  /^\d{4}-(0[1-9]|1[0-2])$/.test(raw) &&
  raw >= FIRST_MONTH &&
  raw <= lastMonth(today)
    ? raw
    : defaultMonth(today);

/** 0 là Chủ nhật. Tính theo UTC để không lệch ngày theo múi giờ máy. */
export const weekdayOf = (period: string, day: number): number => {
  const [year, month] = period.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay();
};

/** Ngày nằm ngoài thời gian làm việc của nhân viên (chưa vào hoặc đã nghỉ). */
export const isOutsideEmployment = (
  period: string,
  day: number,
  member: { startDate: string | null; leaveDate: string | null },
): boolean => {
  const date = `${period}-${String(day).padStart(2, "0")}`;
  return (
    (member.startDate !== null && date < member.startDate) ||
    (member.leaveDate !== null && date > member.leaveDate)
  );
};
