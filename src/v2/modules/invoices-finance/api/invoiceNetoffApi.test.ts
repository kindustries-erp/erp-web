import { beforeEach, describe, expect, it, vi } from "vitest";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import { invoiceNetoffApi } from "./invoiceNetoffApi";

vi.mock("@/v2/shared/api/v2HttpClient", () => ({
  v2HttpClient: { get: vi.fn(), post: vi.fn() },
}));

const get = vi.mocked(v2HttpClient.get);
const post = vi.mocked(v2HttpClient.post);

describe("invoiceNetoffApi", () => {
  beforeEach(() => {
    get.mockReset();
    post.mockReset();
  });

  it("đổi phân bổ sang dạng của panel, dòng không được gỡ thành chỉ đọc", async () => {
    get.mockResolvedValue({
      data: {
        items: [
          {
            id: "a1",
            sourceId: "v1",
            code: "BNK-1",
            transDate: "2026-01-04T00:00:00.000Z",
            description: "Thu tiền",
            amount: 40,
            origin: "NATIVE",
            canReverse: false,
            sourceRemaining: 60,
          },
        ],
        extraData: {
          targetId: "inv-1",
          hiddenAmount: 0,
          code: "HD-1",
          direction: "OUT",
          total: 100,
          used: 40,
          remaining: 60,
          blockedReason: null,
        },
      },
    } as never);

    const detail = await invoiceNetoffApi.detail("inv-1");

    expect(detail.source).toMatchObject({ amount: 100, remaining: 60 });
    expect(detail.items[0]).toMatchObject({
      targetId: "v1",
      issueDate: "2026-01-04",
      invoiceRemaining: 60,
      readOnly: true,
    });
  });

  it("cấn và đổi số qua netoff-flow với đúng Idempotency-Key", async () => {
    await invoiceNetoffApi.allocate(
      {
        invoiceId: "inv-1",
        lines: [{ targetId: "v1", amount: 100 }],
        reversalIds: ["a1"],
      },
      "key-1",
    );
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
        reversalIds: ["a1"],
      },
      { headers: { "Idempotency-Key": "key-1" } },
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
