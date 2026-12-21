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

  it("đếm trước và tải ZIP đều qua route V2", async () => {
    const blob = new Blob(["zip"]);
    const request = { types: ["pdf" as const], ids: ["a"] };
    post.mockResolvedValueOnce({ data: { invoiceCount: 1 } } as never);
    post.mockResolvedValueOnce({ data: blob } as never);
    expect(await invoiceFileExportApi.preview(request)).toEqual({
      invoiceCount: 1,
    });
    expect(await invoiceFileExportApi.download(request)).toBe(blob);
    expect(post.mock.calls.map(([path, body]) => [path, body])).toEqual([
      ["/api/v2/invoices/files/zip/preview", request],
      ["/api/v2/invoices/files/zip", request],
    ]);
  });

  it("lỗi dạng blob: đọc message của server", async () => {
    post.mockRejectedValueOnce({
      response: { data: new Blob([JSON.stringify({ message: "Hết file" })]) },
    });
    await expect(
      invoiceFileExportApi.download({ types: ["xml"], direction: "IN" }),
    ).rejects.toThrow("Hết file");
  });
});
