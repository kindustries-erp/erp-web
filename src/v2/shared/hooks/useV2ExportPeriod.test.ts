import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  initMonth,
  initQuarter,
  monthFirstDay,
  monthLastDay,
  quarterFirstDay,
  quarterLastDay,
} from "@/v2/shared/utils/exportPeriod";

vi.mock("@/v2/shared/hooks/useV2Translation", () => ({
  useV2Translation: () => ({
    t: (_k: string, o: { defaultValue?: string } | string) =>
      typeof o === "string" ? o : (o?.defaultValue ?? _k),
  }),
}));

import { useV2ExportPeriod } from "./useV2ExportPeriod";

describe("useV2ExportPeriod", () => {
  it("mặc định theo kỳ, tháng hiện tại", () => {
    const { result } = renderHook(() => useV2ExportPeriod());
    expect(result.current.exportMode).toBe("by-period");
    expect(result.current.periodType).toBe("month");
    expect(result.current.dateFrom).toBe(monthFirstDay(initMonth()));
    expect(result.current.dateTo).toBe(monthLastDay(initMonth()));
    expect(result.current.periodOptions.length).toBeGreaterThan(0);
  });

  it("đổi sang quý thì khoảng ngày theo quý; tùy chỉnh sửa từng đầu", () => {
    const { result } = renderHook(() => useV2ExportPeriod());
    act(() => result.current.onPeriodTypeChange("quarter"));
    expect(result.current.dateFrom).toBe(quarterFirstDay(initQuarter()));
    expect(result.current.dateTo).toBe(quarterLastDay(initQuarter()));
    act(() => result.current.onDateFromChange("2026-01-05"));
    expect(result.current.dateFrom).toBe("2026-01-05");
    act(() => result.current.setExportMode("by-current-filter"));
    expect(result.current.exportMode).toBe("by-current-filter");
  });
});
