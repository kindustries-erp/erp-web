import { beforeEach, describe, expect, it, vi } from "vitest";

const http = vi.hoisted(() => ({ get: vi.fn(), request: vi.fn() }));
vi.mock("@/v2/shared/api/v2HttpClient", () => ({ v2HttpClient: http }));

import { invoiceVoucherLinkApi } from "./invoiceVoucherLinkApi";

const LINKS = "/api/v2/cashflow-links-flow-finance";

describe("invoiceVoucherLinkApi", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    http.request.mockResolvedValue({ data: { data: {}, issues: [] } });
  });

  it("gắn và gỡ dùng route của cashflow-links, có khóa chống ghi trùng", async () => {
    await invoiceVoucherLinkApi.link("inv-1", "v1");
    await invoiceVoucherLinkApi.unlink("inv-1", "v1");
    const [link, unlink] = http.request.mock.calls.map(([config]) => config);
    expect(link).toMatchObject({
      method: "POST",
      url: `${LINKS}/invoices/inv-1/voucher-links`,
      data: { voucherIds: ["v1"] },
    });
    expect(unlink).toMatchObject({
      method: "DELETE",
      url: `${LINKS}/vouchers/v1/invoice-links/inv-1`,
    });
    expect(link.headers["Idempotency-Key"]).toBeTruthy();
    expect(unlink.headers["Idempotency-Key"]).toBeTruthy();
  });
});
