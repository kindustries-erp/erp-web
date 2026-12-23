import { beforeEach, describe, expect, it, vi } from "vitest";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import { approvalsInboxApi } from "./approvalsInboxApi";

vi.mock("@/v2/shared/api/v2HttpClient", () => ({
  v2HttpClient: { get: vi.fn() },
}));

const get = vi.mocked(v2HttpClient.get);
const pagination = {
  page: 1,
  pageSize: 20,
  total: 3,
  totalPages: 1,
  next: null,
  previous: null,
};

describe("approvalsInboxApi", () => {
  beforeEach(() => get.mockReset());

  it("list gửi page, pageSize, docType và header chi nhánh", async () => {
    get.mockResolvedValueOnce({
      data: {
        items: [{ id: "a" }],
        pagination,
        extraData: { truncatedTypes: ["JOURNAL_ENTRY"], sourceLimit: 200 },
      },
    });
    const res = await approvalsInboxApi.list({
      page: 1,
      pageSize: 20,
      docType: "JOURNAL_ENTRY",
      branchId: "b1",
    });
    expect(get).toHaveBeenCalledWith("/api/v2/approvals-inbox", {
      params: { page: 1, pageSize: 20, docType: "JOURNAL_ENTRY" },
      headers: { "x-erp-branch-id": "b1" },
    });
    expect(res.total).toBe(3);
    expect(res.extra.truncatedTypes).toEqual(["JOURNAL_ENTRY"]);
  });

  it("list không gửi docType và header khi không chọn; pageSize không quá 100", async () => {
    get.mockResolvedValueOnce({ data: { items: [], pagination } });
    const res = await approvalsInboxApi.list({ page: 2, pageSize: 500 });
    expect(get).toHaveBeenCalledWith("/api/v2/approvals-inbox", {
      params: { page: 2, pageSize: 100 },
    });
    expect(res.extra).toEqual({ truncatedTypes: [], sourceLimit: 0 });
  });

  it("count trả total, byType, types; thiếu trường thì dùng giá trị rỗng", async () => {
    get.mockResolvedValueOnce({ data: { total: 2 } });
    expect(await approvalsInboxApi.count("b1")).toEqual({
      total: 2,
      byType: {},
      types: [],
    });
    expect(get).toHaveBeenCalledWith("/api/v2/approvals-inbox/count", {
      headers: { "x-erp-branch-id": "b1" },
      _silentError: true,
    });
  });
});
