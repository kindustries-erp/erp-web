import { beforeEach, describe, expect, it, vi } from "vitest";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import { caseLinkedInvoicesApi } from "./caseLinkedInvoicesApi";

vi.mock("@/v2/shared/api/v2HttpClient", () => ({
  v2HttpClient: {
    post: vi.fn(),
    delete: vi.fn(),
  },
}));

const http = vi.mocked(v2HttpClient);
const BASE = "/api/v2/cases-garage";
const BRANCH = { headers: { "x-erp-branch-id": "b1" } };

beforeEach(() => {
  for (const fn of [http.post, http.delete]) {
    fn.mockReset().mockResolvedValue({ data: { data: { id: "x" } } } as never);
  }
});

describe("caseLinkedInvoicesApi", () => {
  it("gắn: gửi { items }", async () => {
    const items = [
      { invoiceId: "i1" },
      { invoiceId: "i2", linkType: "IN" as const },
    ];
    await caseLinkedInvoicesApi.link("c1", items, "b1");
    expect(http.post).toHaveBeenCalledWith(
      `${BASE}/c1/linked-invoices`,
      { items },
      BRANCH,
    );
  });

  it("gỡ theo id liên kết", async () => {
    await expect(caseLinkedInvoicesApi.unlink("c1", "l1")).resolves.toEqual({
      id: "x",
    });
    expect(http.delete).toHaveBeenCalledWith(
      `${BASE}/c1/linked-invoices/l1`,
      {},
    );
  });
});
