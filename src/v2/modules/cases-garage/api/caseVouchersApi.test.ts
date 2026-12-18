import { beforeEach, describe, expect, it, vi } from "vitest";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import { caseVouchersApi } from "./caseVouchersApi";

vi.mock("@/v2/shared/api/v2HttpClient", () => ({
  v2HttpClient: { get: vi.fn(), request: vi.fn() },
}));

const http = vi.mocked(v2HttpClient);
const BASE = "/api/v2/cashflow-garage/vouchers";

beforeEach(() => {
  http.get.mockReset().mockResolvedValue({ data: { items: [] } } as never);
  http.request
    .mockReset()
    .mockResolvedValue({ data: { data: { id: "v1" }, balances: [] } } as never);
});

describe("caseVouchersApi", () => {
  it("danh sách theo phiếu dịch vụ: lọc caseId, một trang 200, kèm chi nhánh", async () => {
    await expect(caseVouchersApi.listByCase("c1", "b1")).resolves.toEqual({
      items: [],
    });
    expect(http.get).toHaveBeenCalledWith(BASE, {
      params: { caseId: "c1", page: 1, pageSize: 200 },
      headers: { "x-erp-branch-id": "b1" },
    });
  });

  it("tạo: POST gốc kèm khóa chống ghi trùng, trả FlowResult", async () => {
    const payload = {
      voucherType: "RECEIPT" as const,
      amount: 100,
      transDate: "2026-12-01",
      caseId: "c1",
    };
    await expect(caseVouchersApi.create(payload)).resolves.toEqual({
      data: { id: "v1" },
      balances: [],
    });
    const [config] = http.request.mock.calls[0];
    expect(config).toMatchObject({ method: "POST", url: BASE, data: payload });
    expect(config.headers?.["Idempotency-Key"]).toBeTruthy();
  });
});
