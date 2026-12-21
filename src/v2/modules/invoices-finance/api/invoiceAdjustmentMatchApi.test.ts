import { beforeEach, describe, expect, it, vi } from "vitest";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import { invoiceAdjustmentMatchApi as api } from "./invoiceAdjustmentMatchApi";

vi.mock("@/v2/shared/api/v2HttpClient", () => ({
  v2HttpClient: { get: vi.fn(), request: vi.fn() },
}));

const get = vi.mocked(v2HttpClient.get);
const request = vi.mocked(v2HttpClient.request);
const BASE = "/api/v2/invoices";

describe("invoiceAdjustmentMatchApi", () => {
  beforeEach(() => {
    get.mockReset().mockResolvedValue({ data: [] } as never);
    request.mockReset().mockResolvedValue({ data: { issues: [] } } as never);
  });

  it("gợi ý theo chiều và đối tác; tìm hóa đơn gốc theo hóa đơn điều chỉnh", async () => {
    await api.suggestions({ direction: "OUT", taxCode: "0101" });
    await api.candidates("a1", "");
    await api.adjustedLines("o1");
    expect(get.mock.calls).toEqual([
      [
        `${BASE}/adjustment-matches/suggestions`,
        { params: { direction: "OUT", partner_tax_code: "0101" } },
      ],
      [
        `${BASE}/adjustment-matches/candidates`,
        { params: { adjusting_id: "a1", search: undefined, limit: 20 } },
      ],
      [`${BASE}/o1/adjusted-lines`],
    ]);
  });

  it("chạy thử và ghép gửi cùng cặp, có khóa chống ghi trùng", async () => {
    const pairs = [{ adjustingInvoiceId: "a1", originalInvoiceId: "o1" }];
    await api.preview(pairs);
    await api.match(pairs);
    const [preview, match] = request.mock.calls.map(([config]) => config);
    expect(preview.data).toEqual({ pairs, dryRun: true });
    expect(match).toMatchObject({
      url: `${BASE}/adjustment-matches`,
      method: "POST",
      data: { pairs },
    });
    expect(match.headers?.["Idempotency-Key"]).toBeTruthy();
  });

  it("bỏ ghép gửi lý do", async () => {
    await api.cancel("m1", "ghép nhầm");
    expect(request.mock.calls[0][0]).toMatchObject({
      url: `${BASE}/adjustment-matches/m1/cancel`,
      data: { reason: "ghép nhầm" },
    });
  });
});
