import { describe, expect, it, vi } from "vitest";
import {
  garageReconciliationUrl,
  openGarageReconciliation,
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

  it("mở trang ở tab trình duyệt mới", () => {
    const open = vi.spyOn(window, "open").mockReturnValue(null);
    openGarageReconciliation({ caseId: "c1" });
    expect(open).toHaveBeenCalledWith(
      "/garage-reconciliation?caseId=c1",
      "_blank",
      "noopener",
    );
    open.mockRestore();
  });

  it("thiếu ngày, sai kiểu hoặc ngược chiều thì không nhận", () => {
    expect(readGarageReconScope("")).toBeNull();
    expect(readGarageReconScope("from=2026-12-01")).toBeNull();
    expect(readGarageReconScope("from=2026-12-31&to=2026-12-01")).toBeNull();
  });
});
