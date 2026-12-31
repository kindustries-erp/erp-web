import { describe, expect, it } from "vitest";
import {
  garageReconciliationUrl,
  readGarageReconScope,
} from "./garageReconciliationUrl";

describe("garageReconciliationUrl", () => {
  it.each([{ caseId: "c1" }, { dateFrom: "2026-12-01", dateTo: "2026-12-31" }])(
    "link đọc lại ra đúng phạm vi %o",
    (scope) => {
      const url = garageReconciliationUrl(scope);
      expect(url).toMatch(/^\/garage-reconciliation\?/);
      expect(readGarageReconScope(url.split("?")[1])).toEqual(scope);
    },
  );

  it("thiếu ngày, sai kiểu hoặc ngược chiều thì không nhận", () => {
    expect(readGarageReconScope("")).toBeNull();
    expect(readGarageReconScope("from=2026-12-01")).toBeNull();
    expect(readGarageReconScope("from=2026-12-31&to=2026-12-01")).toBeNull();
  });
});
