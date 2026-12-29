import { beforeEach, describe, expect, it, vi } from "vitest";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import { caseLinkedInvoicesApi } from "./caseLinkedInvoicesApi";

vi.mock("@/v2/shared/api/v2HttpClient", () => ({
  v2HttpClient: { request: vi.fn() },
}));

const http = vi.mocked(v2HttpClient);
const BASE = "/api/v2/cases-garage";

beforeEach(() => {
  http.request.mockReset().mockResolvedValue({
    data: { operation: "x", data: { id: "x" } },
  } as never);
});

describe("caseLinkedInvoicesApi", () => {
  it("gắn: gửi { items } kèm khóa chống ghi trùng, trả phần data", async () => {
    const items = [
      { invoiceId: "i1" },
      { invoiceId: "i2", linkType: "IN" as const },
    ];
    await expect(caseLinkedInvoicesApi.link("c1", items)).resolves.toEqual({
      id: "x",
    });
    expect(http.request).toHaveBeenCalledWith({
      url: `${BASE}/c1/linked-invoices`,
      method: "POST",
      data: { items },
      headers: { "Idempotency-Key": expect.any(String) },
    });
  });

  it("gỡ theo id liên kết", async () => {
    await expect(caseLinkedInvoicesApi.unlink("c1", "l1")).resolves.toEqual({
      id: "x",
    });
    expect(http.request).toHaveBeenCalledWith(
      expect.objectContaining({
        url: `${BASE}/c1/linked-invoices/l1`,
        method: "DELETE",
        headers: { "Idempotency-Key": expect.any(String) },
      }),
    );
  });
});
