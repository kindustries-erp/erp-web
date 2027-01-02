import { describe, expect, it } from "vitest";
import type { GarageReconWebSession } from "./garageReconWeb.type";
import { sessionScope, sessionTitle } from "./garageReconPeriod.rule";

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
  it("phiên theo phiếu: tên là mã phiếu, mở lại theo phiếu", () => {
    const one = session({ caseIds: ["c1"], caseCodes: ["GR-1"] });
    expect(sessionTitle(one, k)).toBe("caseTitle GR-1");
    expect(sessionScope(one)).toEqual({ caseId: "c1" });
    const many = session({ caseIds: ["c1", "c2"], caseCodes: ["A", "B"] });
    expect(sessionTitle(many, k)).toBe("manyCases 2");
    expect(sessionScope(many)).toBeNull();
  });
});
