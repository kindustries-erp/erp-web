import { beforeEach, describe, expect, it, vi } from "vitest";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import {
  RECONCILIATION_GARAGE_BASE as BASE,
  garageReconWebApi as webApi,
  reconciliationGarageApi as api,
  fileNameOf,
} from "./reconciliationGarageApi";

vi.mock("@/v2/shared/api/v2HttpClient", () => ({
  v2HttpClient: { get: vi.fn(), post: vi.fn(), put: vi.fn(), request: vi.fn() },
}));

const http = vi.mocked(v2HttpClient);

beforeEach(() => {
  http.get.mockReset().mockResolvedValue({ data: { items: [] } } as never);
  http.request.mockReset();
  http.post.mockReset().mockResolvedValue({
    data: new Blob(["x"]),
    headers: {
      "content-disposition":
        "attachment; filename*=UTF-8''doi-chieu-pdv-2026-12.xlsx",
    },
  } as never);
});

describe("reconciliationGarageApi", () => {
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

  it("apply gửi changeIds qua flowRequest (Idempotency-Key), trả FlowResult", async () => {
    const result = { operation: "x", data: { applied: 2 }, issues: [] };
    http.request.mockResolvedValueOnce({ data: result } as never);
    await expect(api.apply("batch", ["a", "b"])).resolves.toEqual(result);
    expect(http.request).toHaveBeenCalledWith(
      expect.objectContaining({
        url: `${BASE}/batch/apply`,
        method: "POST",
        data: { changeIds: ["a", "b"] },
        headers: { "Idempotency-Key": expect.any(String) },
      }),
    );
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
    http.request.mockResolvedValueOnce({
      data: { data: { batchId: "b1", status: "DISCARDED" }, issues: [] },
    } as never);
    await expect(api.discard("b1")).resolves.toMatchObject({
      data: { batchId: "b1", status: "DISCARDED" },
    });
    expect(http.request).toHaveBeenCalledWith(
      expect.objectContaining({ url: `${BASE}/b1/discard`, method: "POST" }),
    );
  });

  it("fileNameOf: filename thường và mặc định", () => {
    expect(fileNameOf('attachment; filename="a.xlsx"', "x")).toBe("a.xlsx");
    expect(fileNameOf(undefined, "x.xlsx")).toBe("x.xlsx");
  });
});

describe("garageReconWebApi", () => {
  it("mở phiên theo kỳ hoặc một phiếu; lưu nháp gửi kèm version", async () => {
    http.put.mockResolvedValue({ data: { version: 4, savedAt: "x" } } as never);
    await webApi.open({ caseId: "c1" });
    expect(http.post).toHaveBeenCalledWith(`${BASE}/web-sessions`, {
      caseIds: ["c1"],
    });
    const saved = await webApi.saveDraft("s1", 3, []);
    expect(http.put).toHaveBeenCalledWith(`${BASE}/web-sessions/s1/draft`, {
      version: 3,
      rows: [],
    });
    expect(saved.version).toBe(4);
  });

  it("làm mới và kiểm tra gửi version đang có", async () => {
    await webApi.refresh("s1", 5);
    await webApi.preview("s1", 5);
    expect(http.post).toHaveBeenCalledWith(`${BASE}/web-sessions/s1/refresh`, {
      version: 5,
    });
    expect(http.post).toHaveBeenCalledWith(`${BASE}/web-sessions/s1/preview`, {
      version: 5,
    });
  });
});
