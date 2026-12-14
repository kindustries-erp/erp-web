import { beforeEach, describe, expect, it, vi } from "vitest";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import { invoiceNetoffApi } from "./invoiceNetoffApi";

vi.mock("@/v2/shared/api/v2HttpClient", () => ({
  v2HttpClient: { get: vi.fn(), post: vi.fn() },
}));

const post = vi.mocked(v2HttpClient.post);

describe("invoiceNetoffApi", () => {
  beforeEach(() => post.mockReset());

  it("cấn qua netoff-flow với Idempotency-Key, không gọi API v1", async () => {
    await invoiceNetoffApi.allocate("inv-1", [{ id: "v1", amount: 100 }]);
    expect(post).toHaveBeenCalledWith(
      "/api/v2/netoff-flow-finance/allocations",
      {
        lines: [
          {
            sourceId: "v1",
            targetType: "INVOICE",
            targetId: "inv-1",
            amount: 100,
          },
        ],
      },
      { headers: { "Idempotency-Key": expect.any(String) } },
    );
  });

  it("bỏ cấn gọi đảo phân bổ", async () => {
    await invoiceNetoffApi.reverse("a1");
    expect(post).toHaveBeenCalledWith(
      "/api/v2/netoff-flow-finance/allocations/a1/reverse",
      {},
    );
  });
});
