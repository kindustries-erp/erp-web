import { beforeEach, describe, expect, it, vi } from "vitest";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import {
  reconciliationFinanceApi,
  reconciliationResultFileName,
} from "./reconciliationFinanceApi";

vi.mock("@/v2/shared/api/v2HttpClient", () => ({
  v2HttpClient: { get: vi.fn(), post: vi.fn(), request: vi.fn() },
}));
const post = vi.mocked(v2HttpClient.post);
const get = vi.mocked(v2HttpClient.get);
const request = vi.mocked(v2HttpClient.request);

describe("reconciliationFinanceApi", () => {
  // Không trả về mock: vitest coi hàm trả về từ beforeEach là bước dọn và sẽ gọi nó.
  beforeEach(() => {
    post.mockReset();
    get.mockReset();
    request.mockReset();
  });

  it("upload gửi multipart", async () => {
    post.mockResolvedValue({ data: { batchId: "b1" } });
    await reconciliationFinanceApi.preview(new File(["x"], "a.xlsx"));
    const [url, body, config] = post.mock.calls[0];
    expect(url).toContain("/reconciliation/preview");
    expect(body).toBeInstanceOf(FormData);
    expect(config?.headers).toEqual({ "Content-Type": "multipart/form-data" });
  });

  it("lỗi khi tải file vẫn đọc được thông báo của server", async () => {
    const error = {
      response: {
        data: new Blob([JSON.stringify({ message: "Không có dòng tiền" })]),
      },
    };
    post.mockRejectedValue(error);
    await expect(
      reconciliationFinanceApi.exportFile("BANK", {
        accountId: null,
        dateFrom: "2026-01-01",
        dateTo: "2026-01-31",
      }),
    ).rejects.toMatchObject({
      response: { data: { message: "Không có dòng tiền" } },
    });
  });

  it("apply, bỏ lô, hoàn tác đi qua flowRequest và trả FlowResult", async () => {
    const result = { operation: "x", data: { applied: 1 }, issues: [] };
    request.mockResolvedValue({ data: result } as never);
    await expect(reconciliationFinanceApi.apply("b1", ["c1"])).resolves.toEqual(
      result,
    );
    await reconciliationFinanceApi.discard("b1");
    await reconciliationFinanceApi.revert("b1", true);
    const calls = request.mock.calls.map(([c]) => c);
    expect(calls).toEqual([
      expect.objectContaining({
        url: expect.stringContaining("/reconciliation/b1/apply"),
        data: { changeIds: ["c1"] },
        headers: { "Idempotency-Key": expect.any(String) },
      }),
      expect.objectContaining({
        url: expect.stringContaining("/reconciliation/b1/discard"),
      }),
      expect.objectContaining({
        url: expect.stringContaining("/reconciliation/b1/revert"),
        data: { dryRun: true },
      }),
    ]);
  });

  it("file kết quả: GET variant=result; tên file theo quy tắc server", async () => {
    get.mockResolvedValue({ data: new Blob(["r"]) } as never);
    await reconciliationFinanceApi.downloadResult({ id: "b1" } as never);
    expect(get).toHaveBeenCalledWith(
      expect.stringContaining("/reconciliation/b1/file"),
      { params: { variant: "result" }, responseType: "blob" },
    );
    expect(reconciliationResultFileName("doi-chieu.xlsx")).toBe(
      "doi-chieu-ket-qua.xlsx",
    );
    expect(reconciliationResultFileName(null)).toBe("doi-chieu-ket-qua.xlsx");
  });
});
