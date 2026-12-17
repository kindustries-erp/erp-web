import { describe, expect, it } from "vitest";
import { getExportPeriodError } from "./BankStatementExportDrawer.validate";

const t = (_key: string, fallback: string) => fallback;

describe("getExportPeriodError", () => {
  it("theo filter hiện tại thì không kiểm khoảng ngày", () => {
    expect(getExportPeriodError("by-current-filter", "", "", t)).toBeNull();
  });
  it("thiếu ngày thì báo thiếu", () => {
    expect(getExportPeriodError("by-period", "", "2026-12-10", t)).toMatch(
      /đầy đủ/,
    );
  });
  it("từ ngày lớn hơn đến ngày thì báo sai", () => {
    expect(
      getExportPeriodError("by-period", "2026-12-11", "2026-12-10", t),
    ).toMatch(/nhỏ hơn hoặc bằng/);
  });
  it("hợp lệ thì null", () => {
    expect(
      getExportPeriodError("by-period", "2026-12-01", "2026-12-10", t),
    ).toBeNull();
  });
});
