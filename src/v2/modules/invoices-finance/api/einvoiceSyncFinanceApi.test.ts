import { beforeEach, describe, expect, it, vi } from "vitest";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import {
  EINVOICE_SYNC_STREAM_PATH,
  einvoiceSyncFinanceApi as api,
} from "./einvoiceSyncFinanceApi";

vi.mock("@/v2/shared/api/v2HttpClient", () => ({
  v2HttpClient: { get: vi.fn(), post: vi.fn() },
  V2_API_BASE_URL: "",
}));

const get = vi.mocked(v2HttpClient.get);
const post = vi.mocked(v2HttpClient.post);
const BASE = "/api/v2/einvoice-sync-finance";

describe("einvoiceSyncFinanceApi", () => {
  beforeEach(() => {
    get.mockReset();
    post.mockReset();
  });

  it("chỉ gọi route V2", () => {
    expect(EINVOICE_SYNC_STREAM_PATH).toBe(`${BASE}/runs/stream`);
  });

  it("syncPortal: gửi chiều, kỳ và runId", async () => {
    post.mockResolvedValue({ data: { imported: 2, runId: "r1" } } as never);
    const body = {
      direction: "OUT" as const,
      dateFrom: "2026-12-01",
      dateTo: "2026-12-02",
      runId: "r1",
    };
    expect(await api.syncPortal(body)).toMatchObject({ imported: 2 });
    expect(post).toHaveBeenCalledWith(
      `${BASE}/portal/sync`,
      body,
      expect.objectContaining({ timeout: expect.any(Number) }),
    );
  });

  it("tải lại XML, cấu hình và đăng nhập Cổng", async () => {
    post.mockResolvedValue({ data: { count: 3 } } as never);
    await api.bulkDownloadXml("IN", "r2");
    expect(post).toHaveBeenLastCalledWith(`${BASE}/portal/xml-refetch`, {
      direction: "IN",
      runId: "r2",
    });

    get.mockResolvedValue({ data: { hasToken: true } } as never);
    await api.getPortalConfig();
    expect(get).toHaveBeenLastCalledWith(`${BASE}/portal/config`);

    post.mockResolvedValue({
      data: { success: true, hasToken: true },
    } as never);
    const login = await api.login({ username: "0101", cvalue: "a", ckey: "k" });
    expect(login.hasToken).toBe(true);
    expect(post).toHaveBeenLastCalledWith(`${BASE}/portal/login`, {
      username: "0101",
      cvalue: "a",
      ckey: "k",
    });
  });

  it("getCaptcha chỉ giữ nội dung và key", async () => {
    get.mockResolvedValue({
      data: { content: "<svg/>", key: "k1", text: "secret" },
    } as never);
    expect(await api.getCaptcha()).toEqual({ content: "<svg/>", key: "k1" });
  });

  it("importXml: multipart gồm file và runId, chiều nằm trên route", async () => {
    post.mockResolvedValue({ data: { created: 1 } } as never);
    const file = new File(["<x/>"], "a.xml", { type: "text/xml" });
    await api.importXml("IN", [file], "r3");
    const [url, body, config] = post.mock.calls[0] as unknown as [
      string,
      FormData,
      { headers: Record<string, string> },
    ];
    expect(url).toBe(`${BASE}/xml-import/IN`);
    expect(body.getAll("files")).toHaveLength(1);
    expect(body.get("runId")).toBe("r3");
    expect(config.headers["Content-Type"]).toBe("multipart/form-data");
  });

  it("PDF gốc: bắt đầu lượt theo chiều và kỳ", async () => {
    post.mockResolvedValue({ data: { runId: "r1", total: 4 } } as never);
    const body = {
      direction: "IN" as const,
      dateFrom: "2026-12-01",
      dateTo: "2026-12-31",
      includeFailed: false,
      runId: "r1",
    };
    expect(await api.startOriginalPdfSync(body)).toEqual({
      runId: "r1",
      total: 4,
    });
    expect(post).toHaveBeenCalledWith(`${BASE}/original-pdf/runs`, body);
  });

  it("runs: danh sách theo bộ lọc, chi tiết, log sau afterSeq", async () => {
    get.mockResolvedValue({ data: { items: [] } } as never);
    await api.listRuns({ status: "running" });
    expect(get).toHaveBeenLastCalledWith(`${BASE}/runs`, {
      params: { status: "running" },
    });
    await api.getRun("a/b");
    expect(get).toHaveBeenLastCalledWith(`${BASE}/runs/a%2Fb`);
    await api.getRunLines("r1", 12);
    expect(get).toHaveBeenLastCalledWith(`${BASE}/runs/r1/lines`, {
      params: { afterSeq: 12, pageSize: 1000 },
    });
  });
});
