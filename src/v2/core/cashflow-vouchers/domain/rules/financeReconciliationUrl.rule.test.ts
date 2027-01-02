import { afterEach, describe, expect, it, vi } from "vitest";
import {
  financeReconciliationUrl,
  openFinanceReconciliation,
} from "./financeReconciliationUrl.rule";

const link = {
  sourceType: "BANK",
  dateFrom: "2026-10-01",
  dateTo: "2026-10-31",
} as const;

describe("financeReconciliationUrl", () => {
  afterEach(() => vi.restoreAllMocks());

  it("mang nguồn và kỳ, không có sheet khi bỏ trống", () => {
    expect(financeReconciliationUrl(link)).toBe(
      "/finance-reconciliation?source=BANK&from=2026-10-01&to=2026-10-31",
    );
  });

  it("mở tab mới ở sheet được chọn", () => {
    const open = vi.spyOn(window, "open").mockReturnValue(null);
    openFinanceReconciliation({ ...link, sheet: "invoice" });
    expect(open).toHaveBeenCalledWith(
      `${financeReconciliationUrl(link)}&sheet=invoice`,
      "_blank",
      "noopener",
    );
  });
});
