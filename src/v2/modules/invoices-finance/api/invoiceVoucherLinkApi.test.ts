import { beforeEach, describe, expect, it, vi } from "vitest";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import { invoiceVoucherLinkApi } from "./invoiceVoucherLinkApi";

vi.mock("@/v2/shared/api/v2HttpClient", () => ({
  v2HttpClient: { get: vi.fn(), post: vi.fn(), delete: vi.fn() },
}));

describe("invoiceVoucherLinkApi", () => {
  beforeEach(() => vi.clearAllMocks());

  it("gắn và gỡ dùng route của cashflow-links", async () => {
    await invoiceVoucherLinkApi.link("inv-1", "v1");
    expect(v2HttpClient.post).toHaveBeenCalledWith(
      "/api/v2/cashflow-links-flow-finance/invoices/inv-1/voucher-links",
      { voucherIds: ["v1"] },
    );
    await invoiceVoucherLinkApi.unlink("inv-1", "v1");
    expect(v2HttpClient.delete).toHaveBeenCalledWith(
      "/api/v2/cashflow-links-flow-finance/vouchers/v1/invoice-links/inv-1",
    );
  });
});
