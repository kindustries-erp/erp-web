import { beforeEach, describe, expect, it, vi } from "vitest";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import { invoiceFileExportApi } from "./invoiceFileExportApi";

vi.mock("@/v2/shared/api/v2HttpClient", () => ({
  v2HttpClient: { post: vi.fn() },
  V2_API_BASE_URL: "",
}));

const post = vi.mocked(v2HttpClient.post);

describe("invoiceFileExportApi", () => {
  beforeEach(() => post.mockReset());

  it("tải ZIP: trả blob; lỗi blob đọc message của server", async () => {
    const blob = new Blob(["zip"]);
    post.mockResolvedValueOnce({ data: blob } as never);
    expect(
      await invoiceFileExportApi.downloadSelectedFiles(["a"], ["pdf"]),
    ).toBe(blob);
    expect(post.mock.calls[0][0]).toBe(
      "/api/v1/erp-invoices/bulk-download-selected",
    );

    post.mockRejectedValueOnce({
      response: { data: new Blob([JSON.stringify({ message: "Hết file" })]) },
    });
    await expect(
      invoiceFileExportApi.downloadRangeFiles({ direction: "IN" }, ["xml"]),
    ).rejects.toThrow("Hết file");
  });
});
