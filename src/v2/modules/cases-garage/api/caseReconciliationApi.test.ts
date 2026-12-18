import { beforeEach, describe, expect, it, vi } from "vitest";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import {
  CASE_RECONCILIATION_BASE as BASE,
  caseReconciliationApi as api,
  fileNameOf,
} from "./caseReconciliationApi";

vi.mock("@/v2/shared/api/v2HttpClient", () => ({
  v2HttpClient: { get: vi.fn(), post: vi.fn() },
}));

const http = vi.mocked(v2HttpClient);

beforeEach(() => {
  http.get.mockReset().mockResolvedValue({ data: { items: [] } } as never);
  http.post.mockReset().mockResolvedValue({
    data: new Blob(["x"]),
    headers: {
      "content-disposition":
        "attachment; filename*=UTF-8''doi-chieu-pdv-2026-12.xlsx",
    },
  } as never);
});

describe("caseReconciliationApi", () => {
  it("export theo kỳ: gửi ngày, không gửi chi nhánh, đọc tên file từ header", async () => {
    const out = await api.exportFile({
      dateFrom: "2026-12-01",
      dateTo: "2026-12-31",
    });
    expect(http.post).toHaveBeenCalledWith(
      `${BASE}/export`,
      { dateFrom: "2026-12-01", dateTo: "2026-12-31" },
      { responseType: "blob" },
    );
    expect(out.fileName).toBe("doi-chieu-pdv-2026-12.xlsx");
  });

  it("export một PDV: gửi caseIds", async () => {
    await api.exportFile({ caseId: "c1" });
    expect(http.post).toHaveBeenCalledWith(
      `${BASE}/export`,
      { caseIds: ["c1"] },
      { responseType: "blob" },
    );
  });

  it("lịch sử lọc theo PDV", async () => {
    await api.history(2, "c1");
    expect(http.get).toHaveBeenCalledWith(`${BASE}/history`, {
      params: { page: 2, limit: 20, caseId: "c1" },
    });
  });

  it("apply gửi changeIds", async () => {
    http.post.mockResolvedValueOnce({ data: { applied: 2 } } as never);
    await expect(api.apply("batch", ["a", "b"])).resolves.toEqual({
      applied: 2,
    });
    expect(http.post).toHaveBeenCalledWith(`${BASE}/batch/apply`, {
      changeIds: ["a", "b"],
    });
  });

  it("file kết quả: GET variant=result, đọc tên file; bỏ lô: POST discard", async () => {
    http.get.mockResolvedValueOnce({
      data: new Blob(["r"]),
      headers: {
        "content-disposition": 'attachment; filename="a-ket-qua.xlsx"',
      },
    } as never);
    const out = await api.downloadResult("b1");
    expect(http.get).toHaveBeenCalledWith(`${BASE}/b1/file?variant=result`, {
      responseType: "blob",
    });
    expect(out.fileName).toBe("a-ket-qua.xlsx");
    http.post.mockResolvedValueOnce({
      data: { batchId: "b1", status: "DISCARDED" },
    } as never);
    await expect(api.discard("b1")).resolves.toEqual({
      batchId: "b1",
      status: "DISCARDED",
    });
    expect(http.post).toHaveBeenCalledWith(`${BASE}/b1/discard`);
  });

  it("fileNameOf: filename thường và mặc định", () => {
    expect(fileNameOf('attachment; filename="a.xlsx"', "x")).toBe("a.xlsx");
    expect(fileNameOf(undefined, "x.xlsx")).toBe("x.xlsx");
  });
});
