import { beforeEach, describe, expect, it, vi } from "vitest";

const http = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn() }));
vi.mock("@/v2/shared/api/v2HttpClient", () => ({ v2HttpClient: http }));

import { cashflowNetoffApi } from "./cashflowNetoffApi";

const extra = {
  openTotal: 15,
  openCount: 2,
  unallocated: null,
  otherPartnerCodes: [],
};

describe("cashflowNetoffApi.partner", () => {
  beforeEach(() => vi.clearAllMocks());

  it("chỉ giữ hóa đơn có đề xuất trong phiếu nháp", async () => {
    http.get.mockResolvedValue({
      data: {
        items: [
          { invoiceId: "i1", code: "HD-1", remaining: 5, proposed: 5 },
          { invoiceId: "i2", code: "HD-2", remaining: 10, proposed: 0 },
        ],
        extraData: {
          ...extra,
          partner: { id: "p", name: "A", taxCode: "01" },
        },
      },
    });
    const result = await cashflowNetoffApi.partner("v1");
    expect(http.get.mock.calls[0][0]).toMatch(/sources\/v1\/partner$/);
    expect(result.overview).toEqual({ ...extra, name: "A", taxCode: "01" });
    expect(result.proposal).toEqual([
      {
        targetId: "i1",
        code: "HD-1",
        partnerName: "A",
        remaining: 5,
        amount: 5,
      },
    ]);
  });

  it("dòng chưa gắn đối tượng thì không có thẻ công nợ", async () => {
    http.get.mockResolvedValue({
      data: { items: [], extraData: { ...extra, partner: null } },
    });
    await expect(cashflowNetoffApi.partner("v1")).resolves.toEqual({
      overview: null,
      proposal: [],
    });
  });
});
