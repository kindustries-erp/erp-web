import { beforeEach, describe, expect, it, vi } from "vitest";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import { invoiceOriginalPdfApi } from "./invoiceOriginalPdfApi";

vi.mock("@/v2/shared/api/v2HttpClient", () => ({
  v2HttpClient: { get: vi.fn(), post: vi.fn() },
  V2_API_BASE_URL: "",
}));

const get = vi.mocked(v2HttpClient.get);
const post = vi.mocked(v2HttpClient.post);

describe("invoiceOriginalPdfApi", () => {
  beforeEach(() => {
    get.mockReset();
    post.mockReset();
  });

  it("gọi đúng route theo id: tra cứu, tải lại, tải lên multipart", async () => {
    get.mockResolvedValue({ data: { providerCode: "MISA" } } as never);
    post.mockResolvedValue({ data: { success: true } } as never);

    await invoiceOriginalPdfApi.getLookupInfo("a/b");
    expect(get).toHaveBeenCalledWith(
      "/api/v2/einvoice-sync-finance/original-pdf/invoices/a%2Fb/lookup-info",
    );

    const res = await invoiceOriginalPdfApi.download("inv-1");
    expect(res.success).toBe(true);
    expect(post.mock.calls[0][0]).toBe(
      "/api/v2/einvoice-sync-finance/original-pdf/invoices/inv-1/download",
    );

    const file = new File(["%PDF"], "a.pdf", { type: "application/pdf" });
    await invoiceOriginalPdfApi.upload("inv-1", file);
    const [url, body, config] = post.mock.calls[1] as unknown as [
      string,
      FormData,
      { headers: Record<string, string> },
    ];
    expect(url).toBe(
      "/api/v2/einvoice-sync-finance/original-pdf/invoices/inv-1/manual-upload",
    );
    expect(body.get("file")).toBe(file);
    expect(config.headers["Content-Type"]).toBe("multipart/form-data");
  });
});
