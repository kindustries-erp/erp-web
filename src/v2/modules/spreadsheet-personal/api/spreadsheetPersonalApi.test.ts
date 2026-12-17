import { describe, expect, it, vi } from "vitest";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import { spreadsheetPersonalApi } from "./spreadsheetPersonalApi";

vi.mock("@/v2/shared/api/v2HttpClient", () => ({
  v2HttpClient: {
    get: vi.fn(),
    post: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
  },
}));

describe("spreadsheetPersonalApi", () => {
  it("calls list and exportWorkbookBlob with expected endpoints", async () => {
    vi.mocked(v2HttpClient.get).mockResolvedValueOnce({
      data: {
        items: [],
        pagination: {
          page: 1,
          pageSize: 50,
          total: 0,
          totalPages: 1,
          next: null,
          previous: null,
        },
      },
    } as never);
    await spreadsheetPersonalApi.list({ page: 1 });
    expect(v2HttpClient.get).toHaveBeenCalledWith(
      "/api/v2/spreadsheet-personal",
      { params: { page: 1 } },
    );

    const blob = new Blob(["xlsx"]);
    vi.mocked(v2HttpClient.post).mockResolvedValueOnce({ data: blob } as never);
    const out = await spreadsheetPersonalApi.exportWorkbookBlob("Demo", []);
    expect(out).toBe(blob);
    expect(v2HttpClient.post).toHaveBeenCalledWith(
      "/api/v2/spreadsheet-personal/export",
      { title: "Demo", sheets: [] },
      { responseType: "blob" },
    );
  });
});
