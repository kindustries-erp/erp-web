import { beforeEach, describe, expect, it, vi } from "vitest";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import { cashflowReconciliationApi } from "./cashflowReconciliationApi";

vi.mock("@/v2/shared/api/v2HttpClient", () => ({
  v2HttpClient: { get: vi.fn(), post: vi.fn() },
}));
const post = vi.mocked(v2HttpClient.post);

describe("cashflowReconciliationApi", () => {
  // Không trả về mock: vitest coi hàm trả về từ beforeEach là bước dọn và sẽ gọi nó.
  beforeEach(() => {
    post.mockReset();
  });

  it("upload gửi multipart", async () => {
    post.mockResolvedValue({ data: { batchId: "b1" } });
    await cashflowReconciliationApi.preview(new File(["x"], "a.xlsx"));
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
      cashflowReconciliationApi.exportFile("BANK", {
        accountId: null,
        dateFrom: "2026-01-01",
        dateTo: "2026-01-31",
      }),
    ).rejects.toMatchObject({
      response: { data: { message: "Không có dòng tiền" } },
    });
  });
});
