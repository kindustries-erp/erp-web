import { describe, expect, it } from "vitest";
import type { GarageReconWebSession } from "./garageReconWeb.type";
import {
  periodTitle,
  quickPeriods,
  sessionScope,
  sessionTitle,
} from "./garageReconPeriod.rule";

const k = (key: string, vars?: Record<string, unknown>) =>
  [key.replace("drawer.", ""), ...Object.values(vars ?? {})].join(" ");
const session = (
  over: Partial<GarageReconWebSession>,
): GarageReconWebSession => ({
  id: "s",
  dateFrom: null,
  dateTo: null,
  caseIds: [],
  caseCodes: [],
  filled: 1,
  savedAt: "2027-01-01T00:00:00Z",
  ...over,
});

describe("garageReconPeriod.rule", () => {
  it("tháng 1: tháng trước là tháng 12 năm trước", () => {
    expect(
      quickPeriods("2027-01").map(({ caption, scope }) => [
        caption,
        scope.dateFrom,
        scope.dateTo,
      ]),
    ).toEqual([
      ["01/2027", "2027-01-01", "2027-01-31"],
      ["12/2026", "2026-12-01", "2026-12-31"],
      ["2027", "2027-01-01", "2027-12-31"],
    ]);
  });

  it("tên kỳ: trọn tháng, trọn năm, khoảng ngày", () => {
    expect(periodTitle("2026-02-01", "2026-02-28", k)).toBe(
      "monthTitle 02/2026",
    );
    expect(periodTitle("2026-01-01", "2026-12-31", k)).toBe("yearTitle 2026");
    expect(periodTitle("2026-07-01", "2026-07-15", k)).toBe(
      "rangeTitle 01/07/2026 15/07/2026",
    );
  });

  it("phiên theo phiếu: tên là mã phiếu, mở lại theo phiếu", () => {
    const one = session({ caseIds: ["c1"], caseCodes: ["GR-1"] });
    expect(sessionTitle(one, k)).toBe("caseTitle GR-1");
    expect(sessionScope(one)).toEqual({ caseId: "c1" });
    const many = session({ caseIds: ["c1", "c2"], caseCodes: ["A", "B"] });
    expect(sessionTitle(many, k)).toBe("manyCases 2");
    expect(sessionScope(many)).toBeNull();
  });
});
