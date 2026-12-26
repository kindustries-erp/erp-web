import { describe, expect, it, vi } from "vitest";

const http = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock("@/v2/shared/api/v2HttpClient", () => ({ v2HttpClient: http }));

import { financialStatementsApi } from "./financialStatementsApi";

describe("financialStatementsApi.b03", () => {
  it("gọi route báo cáo B03 của phân hệ sao kê với năm và chế độ", async () => {
    http.get.mockResolvedValue({ data: { year: 2026, rows: [] } });
    await expect(financialStatementsApi.b03(2026, "TT200")).resolves.toEqual({
      year: 2026,
      rows: [],
    });
    expect(http.get).toHaveBeenCalledWith(
      "/api/v2/cashflow-vouchers-management/reports/b03",
      { params: { year: 2026, regime: "TT200" } },
    );
  });
});
