import { beforeEach, describe, expect, it, vi } from "vitest";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import { caseVouchersApi } from "./caseVouchersApi";

vi.mock("@/v2/shared/api/v2HttpClient", () => ({
  v2HttpClient: { get: vi.fn(), post: vi.fn() },
}));

const http = vi.mocked(v2HttpClient);
const BASE = "/api/v2/cashflow-vouchers-garage";

beforeEach(() => {
  http.get.mockReset().mockResolvedValue({ data: { items: [] } } as never);
  http.post.mockReset().mockResolvedValue({ data: { id: "v1" } } as never);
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

  it("tạo: POST gốc, trả dòng phiếu", async () => {
    const payload = {
      voucherType: "RECEIPT" as const,
      amount: 100,
      transDate: "2026-12-01",
      caseId: "c1",
    };
    await expect(caseVouchersApi.create(payload)).resolves.toEqual({
      id: "v1",
    });
    expect(http.post).toHaveBeenCalledWith(BASE, payload, {});
  });
});
