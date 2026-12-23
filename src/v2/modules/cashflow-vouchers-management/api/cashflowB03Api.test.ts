import { beforeEach, describe, expect, it, vi } from "vitest";

const http = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock("@/v2/shared/api/v2HttpClient", () => ({ v2HttpClient: http }));

import { cashflowManagementApi } from "./cashflowManagementApi";

describe("cashflowManagementApi.b03Report", () => {
  beforeEach(() => vi.clearAllMocks());

  it("gọi route báo cáo B03 với năm, bỏ chi nhánh rỗng", async () => {
    http.get.mockResolvedValue({ data: { year: 2026, rows: [] } });
    await expect(cashflowManagementApi.b03Report(2026, null)).resolves.toEqual({
      year: 2026,
      rows: [],
    });
    expect(http.get).toHaveBeenCalledWith(
      "/api/v2/cashflow-vouchers-management/reports/b03",
      { params: { year: 2026, branchId: undefined } },
    );
    await cashflowManagementApi.b03Report(2025, "b-1");
    expect(http.get).toHaveBeenLastCalledWith(
      "/api/v2/cashflow-vouchers-management/reports/b03",
      { params: { year: 2025, branchId: "b-1" } },
    );
  });
});
