import { beforeEach, describe, expect, it, vi } from "vitest";
import { garageStockIssueApi } from "./garageStockIssueApi";

const http = vi.hoisted(() => ({
  post: vi.fn(),
  patch: vi.fn(),
  delete: vi.fn(),
}));
vi.mock("@/v2/shared/api/v2HttpClient", () => ({ v2HttpClient: http }));

const BASE = "/api/v2/inventory-movements-garage-issues";
const payload = { voucherDate: "2026-12-22", lines: [] };
const reply = { data: { data: { id: "i1" } } };

describe("garageStockIssueApi", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    http.post.mockResolvedValue(reply);
    http.patch.mockResolvedValue(reply);
    http.delete.mockResolvedValue({ data: {} });
  });

  it("tạo và sửa nháp, trả chi tiết phiếu trong data.data", async () => {
    expect(await garageStockIssueApi.create(payload)).toEqual({ id: "i1" });
    expect(http.post).toHaveBeenCalledWith(BASE, payload);
    await garageStockIssueApi.update("i1", payload);
    expect(http.patch).toHaveBeenCalledWith(`${BASE}/i1`, payload);
  });

  it("ghi sổ, hủy kèm lý do và xóa nháp gọi đúng endpoint", async () => {
    await garageStockIssueApi.post("i1");
    expect(http.post).toHaveBeenLastCalledWith(`${BASE}/i1/post`);
    await garageStockIssueApi.cancel("i1", "nhầm");
    expect(http.post).toHaveBeenLastCalledWith(`${BASE}/i1/cancel`, {
      reason: "nhầm",
    });
    await garageStockIssueApi.remove("i1");
    expect(http.delete).toHaveBeenCalledWith(`${BASE}/i1`);
  });
});
