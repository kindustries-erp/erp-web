import { beforeEach, describe, expect, it, vi } from "vitest";

const { post, get } = vi.hoisted(() => ({ post: vi.fn(), get: vi.fn() }));

vi.mock("@/v2/shared/api/v2HttpClient", () => ({
  v2HttpClient: { post, get },
  V2_API_BASE_URL: "http://test",
}));

import { invoiceExportApi } from "./invoiceExportApi";

describe("invoiceExportApi", () => {
  beforeEach(() => {
    post.mockReset();
    get.mockReset();
  });

  it("bắt đầu job xuất với bộ lọc snake_case của route V1", async () => {
    post.mockResolvedValue({ data: { jobId: "j1", message: "ok" } });

    const res = await invoiceExportApi.startBackgroundExport({
      direction: "IN",
      date_from: "2026-12-01",
      date_to: "2026-12-31",
      selected_columns: ["invoiceNo"],
    });

    expect(res.jobId).toBe("j1");
    expect(post).toHaveBeenCalledWith(
      "/api/v1/erp-invoices/export/excel/background",
      expect.objectContaining({
        direction: "IN",
        selected_columns: ["invoiceNo"],
      }),
    );
  });

  it("đọc lịch sử xuất theo trang", async () => {
    get.mockResolvedValue({ data: { items: [], total: 0 } });
    await invoiceExportApi.listBackgroundHistory(2, 5);
    expect(get).toHaveBeenCalledWith(
      "/api/v1/erp-invoices/export/excel/background/history",
      { params: { page: 2, pageSize: 5 } },
    );
  });
});
