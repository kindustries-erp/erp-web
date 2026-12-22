import { beforeEach, describe, expect, it, vi } from "vitest";

const http = vi.hoisted(() => ({ get: vi.fn(), request: vi.fn() }));
vi.mock("@/v2/shared/api/v2HttpClient", () => ({ v2HttpClient: http }));

import { cashflowInvoiceLinksApi } from "./cashflowInvoiceLinksApi";

const VOUCHER = "/api/v2/cashflow-links-flow-finance/vouchers/v1";

describe("cashflowInvoiceLinksApi lệnh ghi", () => {
  beforeEach(() => vi.clearAllMocks());

  it("gắn trả cặp đã gắn và cặp bỏ qua từ data của FlowResult", async () => {
    const data = {
      linked: [
        {
          source: { type: "CASHFLOW", id: "v1", code: "SK-1" },
          target: { type: "INVOICE", id: "i1", code: "HD-1" },
        },
      ],
      skipped: [],
    };
    http.request.mockResolvedValue({ data: { data, issues: [] } });
    await expect(
      cashflowInvoiceLinksApi.link("v1", ["i1"], "SUGGESTION"),
    ).resolves.toEqual(data);
    const [config] = http.request.mock.calls[0];
    expect(config).toMatchObject({
      method: "POST",
      url: `${VOUCHER}/invoice-links`,
      data: { invoiceIds: ["i1"], linkSource: "SUGGESTION" },
    });
    expect(config.headers["Idempotency-Key"]).toBeTruthy();
  });

  it("gỡ gửi DELETE kèm khóa chống ghi trùng", async () => {
    http.request.mockResolvedValue({ data: { data: {}, issues: [] } });
    await cashflowInvoiceLinksApi.unlink("v1", "i1");
    const [config] = http.request.mock.calls[0];
    expect(config).toMatchObject({
      method: "DELETE",
      url: `${VOUCHER}/invoice-links/i1`,
    });
    expect(config.headers["Idempotency-Key"]).toBeTruthy();
  });
});
