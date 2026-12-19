import { beforeEach, describe, expect, it, vi } from "vitest";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import { invoiceNetoffApi } from "./invoiceNetoffApi";

vi.mock("@/v2/shared/api/v2HttpClient", () => ({
  v2HttpClient: { get: vi.fn(), request: vi.fn() },
}));

const get = vi.mocked(v2HttpClient.get);
const request = vi.mocked(v2HttpClient.request);

describe("invoiceNetoffApi", () => {
  beforeEach(() => {
    get.mockReset();
    request.mockReset();
    request.mockResolvedValue({ data: { issues: [] } } as never);
  });

  it("đổi phân bổ sang dạng của panel, dòng không được gỡ thành chỉ đọc", async () => {
    get.mockResolvedValue({
      data: {
        items: [
          {
            id: "a1",
            source: { type: "BANK", id: "v1", code: "BNK-1" },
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

  it("cấn và đổi số qua netoff-flow; chạy thử gửi cùng nội dung kèm dryRun", async () => {
    const command = {
      invoiceId: "inv-1",
      lines: [{ targetId: "v1", amount: 100 }],
      reversalIds: ["a1"],
    };
    const body = {
      lines: [
        {
          sourceId: "v1",
          targetType: "INVOICE",
          targetId: "inv-1",
          amount: 100,
        },
      ],
      reversalIds: ["a1"],
    };
    await invoiceNetoffApi.preview(command);
    await invoiceNetoffApi.allocate(command);
    const [preview, allocate] = request.mock.calls.map(([config]) => config);
    expect(preview).toMatchObject({
      url: "/api/v2/netoff-flow-finance/allocations",
      method: "POST",
      data: { ...body, dryRun: true },
    });
    expect(allocate.data).toEqual(body);
    expect(allocate.headers?.["Idempotency-Key"]).toBeTruthy();
  });

  it("bỏ cấn gọi đảo phân bổ, có khóa chống ghi trùng", async () => {
    await invoiceNetoffApi.reverse("a1");
    const [config] = request.mock.calls[0];
    expect(config.url).toBe(
      "/api/v2/netoff-flow-finance/allocations/a1/reverse",
    );
    expect(config.headers?.["Idempotency-Key"]).toBeTruthy();
  });
});
