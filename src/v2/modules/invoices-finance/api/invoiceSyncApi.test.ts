import { beforeEach, describe, expect, it, vi } from "vitest";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import { invoiceSyncApi } from "./invoiceSyncApi";

vi.mock("@/v2/shared/api/v2HttpClient", () => ({
  v2HttpClient: { get: vi.fn(), post: vi.fn() },
  V2_API_BASE_URL: "",
}));

const get = vi.mocked(v2HttpClient.get);
const post = vi.mocked(v2HttpClient.post);

describe("invoiceSyncApi", () => {
  beforeEach(() => {
    get.mockReset();
    post.mockReset();
  });

  it("syncPortal: đổi chiều sang type của route V1, gửi kèm runId", async () => {
    post.mockResolvedValue({ data: { imported: 2, runId: "r1" } } as never);

    const res = await invoiceSyncApi.syncPortal({
      direction: "OUT",
      dateFrom: "2026-12-01",
      dateTo: "2026-12-02",
      runId: "r1",
    });

    expect(res).toMatchObject({ imported: 2, runId: "r1" });
    expect(post).toHaveBeenCalledWith(
      "/api/v1/erp-invoices/portal/sync",
      {
        dateFrom: "2026-12-01",
        dateTo: "2026-12-02",
        runId: "r1",
        type: "sold",
      },
      expect.objectContaining({ timeout: expect.any(Number) }),
    );
  });

  it("bulkDownloadXml và login gọi đúng route", async () => {
    post.mockResolvedValue({ data: { count: 3 } } as never);
    await invoiceSyncApi.bulkDownloadXml("IN", "r2");
    expect(post).toHaveBeenLastCalledWith(
      "/api/v1/erp-invoices/portal/bulk-download-xml",
      { direction: "IN", runId: "r2" },
    );

    post.mockResolvedValue({
      data: { success: true, hasToken: true },
    } as never);
    const login = await invoiceSyncApi.login({
      username: "0101",
      cvalue: "abc",
      ckey: "k",
    });
    expect(login.hasToken).toBe(true);
  });

  it("getCaptcha chỉ giữ nội dung và key (không giữ đáp án)", async () => {
    get.mockResolvedValue({
      data: { content: "<svg/>", key: "k1", text: "secret" },
    } as never);
    expect(await invoiceSyncApi.getCaptcha()).toEqual({
      content: "<svg/>",
      key: "k1",
    });
  });

  it("importXml: multipart gồm các file và runId, chiều IN gọi buyer", async () => {
    post.mockResolvedValue({ data: { created: 1, runId: "r3" } } as never);
    const file = new File(["<x/>"], "a.xml", { type: "text/xml" });

    await invoiceSyncApi.importXml("IN", [file], "r3");

    const [url, body, config] = post.mock.calls[0] as unknown as [
      string,
      FormData,
      { headers: Record<string, string> },
    ];
    expect(url).toBe("/api/v1/erp-invoices/bulk-import-xml/buyer");
    expect(body.getAll("files")).toHaveLength(1);
    expect(body.get("runId")).toBe("r3");
    expect(config.headers["Content-Type"]).toBe("multipart/form-data");
  });

  it("PDF gốc NCC: gửi chiều, kỳ, includeFailed và runId", async () => {
    post.mockResolvedValue({
      data: { syncId: "s1", totalFound: 4, runId: "r1" },
    } as never);
    const body = {
      companyTaxCode: "0101",
      syncType: "purchase" as const,
      fromDate: "2026-12-01",
      toDate: "2026-12-31",
      includeFailed: false,
      runId: "r1",
    };
    const start = await invoiceSyncApi.startOriginalPdfSync(body);
    expect(post).toHaveBeenCalledWith(
      "/api/v1/erp-invoices/original-pdf/sync-advanced",
      body,
    );
    expect(start.runId).toBe("r1");
  });

  it("tải file: trả blob; lỗi blob đọc message của server", async () => {
    const blob = new Blob(["zip"]);
    post.mockResolvedValueOnce({ data: blob } as never);
    expect(await invoiceSyncApi.downloadSelectedFiles(["a"], ["pdf"])).toBe(
      blob,
    );

    post.mockRejectedValueOnce({
      response: { data: new Blob([JSON.stringify({ message: "Hết file" })]) },
    });
    await expect(
      invoiceSyncApi.downloadRangeFiles({ direction: "IN" }, ["xml"]),
    ).rejects.toThrow("Hết file");
  });
});
