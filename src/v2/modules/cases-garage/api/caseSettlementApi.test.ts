import { beforeEach, describe, expect, it, vi } from "vitest";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import { caseSettlementApi } from "./caseSettlementApi";

vi.mock("@/v2/shared/api/v2HttpClient", () => ({
  v2HttpClient: { get: vi.fn(), request: vi.fn() },
}));

const http = vi.mocked(v2HttpClient);
const BASE = "/api/v2/case-settlement-process-garage";

beforeEach(() => {
  http.get.mockReset().mockResolvedValue({ data: {} } as never);
  http.request.mockReset().mockResolvedValue({ data: {} } as never);
});

describe("caseSettlementApi", () => {
  it("tìm sao kê: bỏ ô tìm trống, gửi phiếu khi bổ sung", async () => {
    await caseSettlementApi.statements("d1", {
      search: " ",
      page: 1,
      pageSize: 10,
      voucherId: "v1",
    });
    expect(http.get).toHaveBeenCalledWith(
      `${BASE}/debts/d1/statement-candidates`,
      { params: { page: 1, pageSize: 10, voucherId: "v1" } },
    );
  });

  it("lưu và gỡ gửi khóa chống ghi trùng; chạy thử gửi dryRun", async () => {
    await caseSettlementApi.settle({ debtId: "d1", invoices: [] }, true);
    await caseSettlementApi.release({ debtId: "d1", voucherId: "v1" });
    expect(http.request.mock.calls.map(([c]) => [c.url, c.data])).toEqual([
      [`${BASE}/settle`, { debtId: "d1", invoices: [], dryRun: true }],
      [`${BASE}/release`, { debtId: "d1", voucherId: "v1", dryRun: false }],
    ]);
    for (const [config] of http.request.mock.calls) {
      expect(config.headers?.["Idempotency-Key"]).toBeTruthy();
    }
  });
});
