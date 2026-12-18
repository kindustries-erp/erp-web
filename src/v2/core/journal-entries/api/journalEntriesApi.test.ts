import { beforeEach, describe, expect, it, vi } from "vitest";

const http = vi.hoisted(() => ({ get: vi.fn(), request: vi.fn() }));
vi.mock("@/v2/shared/api/v2HttpClient", () => ({ v2HttpClient: http }));

import { journalEntriesV2Api } from "./journalEntriesApi";

const FLOW = "/api/v2/posting-flow-finance";
const sent = () => http.request.mock.calls.map(([config]) => config);

describe("journalEntriesV2Api lệnh hạch toán", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    http.request.mockResolvedValue({ data: { data: [], issues: [] } });
  });

  it("tạo bút toán gửi scope, trả cả data và issues", async () => {
    const result = { data: { created: 1 }, issues: [{ code: "ITEM_FAILED" }] };
    http.request.mockResolvedValue({ data: result });
    const input = {
      scope: "CASHFLOW" as const,
      dateFrom: "2026-12-01",
      dateTo: "2026-12-31",
    };
    await expect(journalEntriesV2Api.sync(input)).resolves.toEqual(result);
    expect(sent()[0]).toMatchObject({ url: `${FLOW}/sync`, data: input });
  });

  it("từ chối và hủy gửi lý do ở note", async () => {
    await journalEntriesV2Api.reject("e1", "sai");
    await journalEntriesV2Api.cancel("e2", "nhầm");
    expect(sent()).toMatchObject([
      { url: `${FLOW}/reject/e1`, data: { note: "sai" } },
      { url: `${FLOW}/cancel/e2`, data: { note: "nhầm" } },
    ]);
  });

  it("mọi lệnh đều có khóa chống ghi trùng", async () => {
    await journalEntriesV2Api.approve(["e1"], true);
    await journalEntriesV2Api.reject("e1", "");
    expect(sent()[0].data).toEqual({ ids: ["e1"], acceptStale: true });
    expect(sent().every((c) => c.headers["Idempotency-Key"])).toBe(true);
  });
});
