import { beforeEach, describe, expect, it, vi } from "vitest";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import { caseDebtInvoicesApi } from "./caseDebtInvoicesApi";

vi.mock("@/v2/shared/api/v2HttpClient", () => ({
  v2HttpClient: { get: vi.fn() },
}));

const get = vi.mocked(v2HttpClient.get);
const BASE = "/api/v2/debt-invoices-garage";

beforeEach(() => {
  get.mockReset().mockResolvedValue({ data: { ok: 1 } } as never);
});

describe("caseDebtInvoicesApi", () => {
  it("tìm hóa đơn: bỏ ô tìm trống, cắt khoảng trắng", async () => {
    const page = { page: 1, pageSize: 20 };
    await caseDebtInvoicesApi.candidates("d1", { ...page, search: "  " });
    await caseDebtInvoicesApi.candidates("d1", { ...page, search: " 101 " });
    const url = `${BASE}/debts/d1/candidates`;
    expect(get).toHaveBeenNthCalledWith(1, url, { params: page });
    expect(get).toHaveBeenNthCalledWith(2, url, {
      params: { ...page, search: "101" },
    });
  });
});
