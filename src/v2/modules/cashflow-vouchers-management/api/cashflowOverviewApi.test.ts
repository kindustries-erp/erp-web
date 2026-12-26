import { beforeEach, describe, expect, it, vi } from "vitest";
import { createInitialQuery } from "@/v2/shared/components";

const get = vi.hoisted(() => vi.fn());
vi.mock("@/v2/shared/api/v2HttpClient", () => ({ v2HttpClient: { get } }));

import {
  cashflowOverviewApi,
  toPartnerFlowParams,
} from "./cashflowOverviewApi";

const range = {
  from: "2026-12-01",
  to: "2026-12-26",
  compareFrom: "2026-11-01",
  compareTo: "2026-11-26",
};

describe("cashflowOverviewApi", () => {
  beforeEach(() => get.mockReset().mockResolvedValue({ data: {} }));

  it("tổng quan gửi đủ kỳ và kỳ so sánh", async () => {
    await cashflowOverviewApi.overview(range);
    expect(get).toHaveBeenCalledWith(
      "/api/v2/cashflow-vouchers-management/overview",
      {
        params: {
          date_from: "2026-12-01",
          date_to: "2026-12-26",
          compare_from: "2026-11-01",
          compare_to: "2026-11-26",
        },
      },
    );
  });

  it("giá trị mặc định của lọc và sắp xếp không gửi lên", () => {
    const base = { search: " ", page: 2, pageSize: 20 } as const;
    expect(
      toPartnerFlowParams(range, { ...base, flow: "ALL", sort: "size" }),
    ).toMatchObject({ search: undefined, flow: undefined, sortBy: undefined });
    expect(
      toPartnerFlowParams(range, { ...base, flow: "UNLINKED", sort: "net" }),
    ).toMatchObject({ flow: "UNLINKED", sortBy: "net", sortDir: "DESC" });
  });

  it("giao dịch của đối tượng gửi khóa và khoảng ngày, không ép nguồn tiền", async () => {
    const result = await cashflowOverviewApi.partnerVouchers(
      createInitialQuery(),
      { partnerKey: "id_1", from: "2026-12-01", to: "2026-12-26" },
    );
    expect(get.mock.calls[0][1].params).toMatchObject({
      partnerKey: "id_1",
      date_from: "2026-12-01",
      date_to: "2026-12-26",
      sourceType: undefined,
    });
    expect(result).toEqual({ items: [], total: 0, summaries: undefined });
  });
});
