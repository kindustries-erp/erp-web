import { describe, expect, it, vi } from "vitest";

const get = vi.hoisted(() => vi.fn());
vi.mock("@/v2/shared/api/v2HttpClient", () => ({ v2HttpClient: { get } }));

import { garageCashflowApi } from "./garageCashflowApi";

describe("garageCashflowApi.stats", () => {
  it("gọi GET stats theo kỳ và đổi khung chung sang số liệu chip", async () => {
    get.mockResolvedValue({
      data: { total: 7, groups: {}, metrics: { receiptPaid: 10 } },
    });

    await expect(garageCashflowApi.stats("2026-12-01", "")).resolves.toEqual({
      receiptPaid: 10,
      voucherCount: 7,
    });
    expect(get).toHaveBeenCalledWith(expect.stringMatching(/\/stats$/), {
      params: { date_from: "2026-12-01", date_to: undefined },
    });
  });
});
