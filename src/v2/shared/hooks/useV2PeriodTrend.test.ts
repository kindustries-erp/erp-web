import { describe, expect, it } from "vitest";
import { renderHook } from "@testing-library/react";
import { useV2PeriodTrend } from "./useV2PeriodTrend";

const range = {
  from: "2026-12-01",
  to: "2026-12-26",
  compareFrom: "2026-11-01",
  compareTo: "2026-11-26",
};
const trend = () => renderHook(() => useV2PeriodTrend(range)).result.current;

describe("useV2PeriodTrend", () => {
  it("ghi phần trăm và khoảng so sánh", () => {
    expect(trend()(150, 100)).toEqual({
      direction: "up",
      label: "▲ +50% so với 01/11–26/11",
    });
    expect(trend()(75, 100).direction).toBe("down");
  });

  it("số trung tính không tô màu tốt xấu", () => {
    expect(trend()(150, 100, { neutral: true }).direction).toBe("flat");
  });

  it("kỳ trước bằng 0 hoặc chưa có thì không tính phần trăm", () => {
    expect(trend()(150, 0).label).toBe("Kỳ trước chưa có số để so");
    expect(trend()(150, undefined).direction).toBe("flat");
  });

  it("kỳ trước âm: tăng lên vẫn là tăng", () => {
    expect(trend()(50, -100).direction).toBe("up");
  });
});
