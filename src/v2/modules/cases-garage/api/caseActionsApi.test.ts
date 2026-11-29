import { beforeEach, describe, expect, it, vi } from "vitest";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import { CASE_EXPORT_STREAM_PATH, caseExportApi } from "./caseExportApi";
import { caseFinancialsApi } from "./caseFinancialsApi";
import { caseSyncApi } from "./caseSyncApi";

vi.mock("@/v2/shared/api/v2HttpClient", () => ({
  v2HttpClient: { get: vi.fn(), post: vi.fn() },
  V2_API_BASE_URL: "http://test",
}));

const get = vi.mocked(v2HttpClient.get);
const post = vi.mocked(v2HttpClient.post);
const BASE = "/api/v2/cases-garage";
const EXPORT = `${BASE}/export/excel`;
const BRANCH = { headers: { "x-erp-branch-id": "b1" } };

beforeEach(() => {
  get.mockReset().mockResolvedValue({ data: {} } as never);
  post.mockReset().mockResolvedValue({ data: {} } as never);
});

describe("caseFinancialsApi", () => {
  it.each([
    ["summary", "financial-summary"],
    ["settlements", "settlements"],
    ["grossProfit", "gross-profit"],
    ["linkedInvoices", "linked-invoices"],
    ["traceabilityGraph", "traceability-graph"],
  ] as const)("%s gọi :id/%s kèm chi nhánh", async (method, resource) => {
    await caseFinancialsApi[method]("c1", "b1");
    expect(get).toHaveBeenCalledWith(`${BASE}/c1/${resource}`, BRANCH);
  });
});

describe("caseSyncApi", () => {
  it("startAll và status không gửi chi nhánh", async () => {
    await caseSyncApi.startAll({ scope: "cases" });
    expect(post).toHaveBeenCalledWith(`${BASE}/sync`, { scope: "cases" });
    await caseSyncApi.status();
    expect(get).toHaveBeenCalledWith(`${BASE}/sync/status`);
  });

  it("syncCase gửi chi nhánh", async () => {
    await caseSyncApi.syncCase("c1", "b1");
    expect(post).toHaveBeenCalledWith(`${BASE}/c1/sync`, {}, BRANCH);
  });
});

describe("caseExportApi", () => {
  const payload = { mode: "by-current-filter" as const };

  it("bắt đầu job theo chi nhánh đang chọn", async () => {
    await caseExportApi.startBackgroundExport(payload, "b1");
    expect(post).toHaveBeenCalledWith(`${EXPORT}/background`, payload, BRANCH);
  });

  it("không chọn chi nhánh thì không gửi header", async () => {
    await caseExportApi.startBackgroundExport(payload);
    expect(post).toHaveBeenCalledWith(`${EXPORT}/background`, payload);
  });

  it("lịch sử, tải file và luồng tiến độ đúng đường dẫn", async () => {
    await caseExportApi.listBackgroundHistory();
    expect(get).toHaveBeenLastCalledWith(`${EXPORT}/background/history`, {
      params: { page: 1, pageSize: 10 },
    });
    await caseExportApi.downloadBackgroundFile("j1");
    expect(get).toHaveBeenLastCalledWith(`${EXPORT}/background/j1/download`, {
      responseType: "blob",
    });
    expect(CASE_EXPORT_STREAM_PATH).toBe(`${EXPORT}/progress`);
  });
});
