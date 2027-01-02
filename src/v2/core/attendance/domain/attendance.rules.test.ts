import { describe, expect, it } from "vitest";
import {
  cellText,
  defaultMonth,
  formatDays,
  isOutsideEmployment,
  lastMonth,
  readMonth,
  weekdayOf,
} from "./attendance.rules";

describe("attendance.rules", () => {
  it("tháng mặc định không sớm hơn 01/2027, mở được tới tháng sau", () => {
    expect(defaultMonth(new Date(2026, 9, 5))).toBe("2027-01");
    expect(defaultMonth(new Date(2027, 2, 5))).toBe("2027-03");
    expect(lastMonth(new Date(2027, 11, 31))).toBe("2028-01");
  });

  it("tháng trên URL sai hoặc ngoài khoảng thì về mặc định", () => {
    const today = new Date(2027, 2, 5);
    expect(readMonth("2027-04", today)).toBe("2027-04");
    for (const raw of [null, "2027-13", "2026-12", "2027-05", "abc"])
      expect(readMonth(raw, today)).toBe("2027-03");
  });

  it("chữ trên ô và số công theo cách viết Việt Nam", () => {
    expect(cellText({ day: 1, code: "X", overtimeHours: 0 })).toBe("X");
    expect(cellText({ day: 1, code: "X", overtimeHours: 1.5 })).toBe("X+1,5");
    expect(formatDays(1014)).toBe("1.014");
    expect(formatDays(null)).toBe("—");
  });

  it("thứ trong tuần và ngày ngoài thời gian làm việc", () => {
    expect(weekdayOf("2027-01", 3)).toBe(0);
    const member = { startDate: "2027-01-05", leaveDate: "2027-01-20" };
    expect(isOutsideEmployment("2027-01", 4, member)).toBe(true);
    expect(isOutsideEmployment("2027-01", 5, member)).toBe(false);
    expect(isOutsideEmployment("2027-01", 21, member)).toBe(true);
  });
});
