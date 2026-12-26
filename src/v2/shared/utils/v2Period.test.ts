import { describe, expect, it } from "vitest";
import {
  resolveV2Period,
  v2MonthRange,
  v2PeriodOptions,
  v2PeriodUnit,
} from "./v2Period";

const NOW = new Date(2026, 11, 26);

describe("resolveV2Period", () => {
  it("tháng đang chạy so với cùng số ngày tháng trước", () => {
    expect(resolveV2Period("2026-12", NOW)).toEqual({
      from: "2026-12-01",
      to: "2026-12-26",
      compareFrom: "2026-11-01",
      compareTo: "2026-11-26",
    });
  });

  it("kỳ trước ngắn hơn thì dừng ở ngày cuối của kỳ đó", () => {
    expect(resolveV2Period("2026-03", new Date(2026, 2, 30)).compareTo).toBe(
      "2026-02-28",
    );
  });

  it("kỳ đã qua so trọn kỳ trước, qua cả năm trước", () => {
    expect(resolveV2Period("2026-01", NOW)).toEqual({
      from: "2026-01-01",
      to: "2026-01-31",
      compareFrom: "2025-12-01",
      compareTo: "2025-12-31",
    });
    expect(resolveV2Period("2026-Q1", NOW)).toMatchObject({
      to: "2026-03-31",
      compareFrom: "2025-10-01",
      compareTo: "2025-12-31",
    });
  });

  it("quý và năm đang chạy tính tới hôm nay", () => {
    expect(resolveV2Period("2026-Q4", NOW)).toMatchObject({
      from: "2026-10-01",
      to: "2026-12-26",
      compareFrom: "2026-07-01",
      compareTo: "2026-09-25",
    });
    expect(resolveV2Period("2026", NOW)).toMatchObject({
      to: "2026-12-26",
      compareTo: "2025-12-26",
    });
  });
});

describe("v2PeriodUnit, tùy chọn kỳ và tháng", () => {
  it("nhận đúng dạng, từ chối giá trị lạ", () => {
    expect(v2PeriodUnit("2026-12")).toBe("month");
    expect(v2PeriodUnit("2026-Q4")).toBe("quarter");
    expect(v2PeriodUnit("2026")).toBe("year");
    expect(v2PeriodUnit("2026-13")).toBeNull();
    expect(v2PeriodUnit(null)).toBeNull();
  });

  it("kỳ hiện tại đứng đầu, nhãn do nơi gọi dựng", () => {
    expect(v2PeriodOptions("quarter", (v) => `Q:${v}`, NOW)[0]).toEqual({
      value: "2026-Q4",
      label: "Q:2026-Q4",
    });
  });

  it("trọn tháng", () => {
    expect(v2MonthRange("2026-02")).toEqual({
      from: "2026-02-01",
      to: "2026-02-28",
    });
  });
});
