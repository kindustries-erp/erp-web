import { beforeEach, describe, expect, it, vi } from "vitest";

const http = vi.hoisted(() => ({
  get: vi.fn(),
  post: vi.fn(),
  delete: vi.fn(),
}));
vi.mock("@/v2/shared/api/v2HttpClient", () => ({ v2HttpClient: http }));

import {
  garageCashflowFilesApi,
  garageCashflowFilesPath,
  uploadGarageCashflowPendingFiles,
} from "./garageCashflowFilesApi";

const file = new File(["x"], "a.pdf", { type: "application/pdf" });

describe("garageCashflowFilesApi", () => {
  beforeEach(() => vi.clearAllMocks());

  it("dùng route đính kèm của phiếu", () => {
    expect(garageCashflowFilesApi("v1").basePath).toBe(
      "/api/v2/cashflow-vouchers-garage/v1/attachments",
    );
    expect(garageCashflowFilesPath("v2")).toContain("/v2/attachments");
  });

  it("không có tệp thì không gọi API", async () => {
    expect(await uploadGarageCashflowPendingFiles("v1", [])).toBe(true);
    expect(http.post).not.toHaveBeenCalled();
  });

  it("tải lỗi thì trả false, không ném lỗi", async () => {
    http.post.mockRejectedValueOnce(new Error("400"));
    expect(await uploadGarageCashflowPendingFiles("v1", [file])).toBe(false);
    http.post.mockResolvedValueOnce({ data: { data: [] } });
    expect(await uploadGarageCashflowPendingFiles("v1", [file])).toBe(true);
    expect(http.post.mock.calls[1][0]).toBe(
      "/api/v2/cashflow-vouchers-garage/v1/attachments",
    );
  });
});
