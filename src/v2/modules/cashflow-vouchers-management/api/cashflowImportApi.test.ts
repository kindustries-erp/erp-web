import { beforeEach, describe, expect, it, vi } from "vitest";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import {
  buildCashflowImportForm,
  cashflowImportApi,
} from "./cashflowImportApi";

vi.mock("@/v2/shared/api/v2HttpClient", () => ({
  v2HttpClient: { get: vi.fn(), post: vi.fn(), delete: vi.fn() },
}));

const file = (name: string) => new File(["x"], name, { type: "text/csv" });

describe("buildCashflowImportForm", () => {
  it("lặp field files và chỉ gửi id có giá trị", () => {
    const form = buildCashflowImportForm({
      files: [file("a.csv"), file("b.csv")],
      sourceType: "BANK",
      bankAccountId: "acc1",
      branchId: "br1",
    });
    expect(form.getAll("files")).toHaveLength(2);
    expect(form.has("sourceType")).toBe(false);
    expect(form.get("bankAccountId")).toBe("acc1");
    expect(form.get("branchId")).toBe("br1");
    expect(form.has("cashBookId")).toBe(false);
    expect(form.has("skipKeys")).toBe(false);
  });

  it("gửi khóa bỏ qua dạng chuỗi JSON", () => {
    const form = buildCashflowImportForm({
      files: [file("a.csv")],
      sourceType: "CASH",
      cashBookId: "cb",
      skipKeys: ["REF_1", "REF_2"],
    });
    expect(form.get("skipKeys")).toBe('["REF_1","REF_2"]');
  });
});

describe("cashflowImportApi", () => {
  beforeEach(() => vi.clearAllMocks());

  it("import gửi multipart tới /import và trả kết quả", async () => {
    const result = {
      success: true,
      count: 2,
      updatedCount: 0,
      skippedCount: 1,
      importBatchId: "b1",
    };
    vi.mocked(v2HttpClient.post).mockResolvedValue({ data: result });
    const out = await cashflowImportApi.importStatement({
      files: [file("a.csv")],
      sourceType: "CASH",
      cashBookId: "cb1",
    });
    expect(out).toEqual(result);
    const [url, body, config] = vi.mocked(v2HttpClient.post).mock.calls[0];
    expect(url).toBe("/api/v2/cashflow-vouchers-management/import");
    expect(body).toBeInstanceOf(FormData);
    expect(config).toEqual({
      headers: { "Content-Type": "multipart/form-data" },
    });
  });

  it("kiểm tra gọi /import/preview; file mẫu và lịch sử theo đúng loại tài khoản", async () => {
    const base = "/api/v2/cashflow-vouchers-management/import";
    vi.mocked(v2HttpClient.post).mockResolvedValue({ data: {} });
    vi.mocked(v2HttpClient.get).mockResolvedValue({ data: {} });
    await cashflowImportApi.previewImport({
      files: [file("a.csv")],
      sourceType: "BANK",
      bankAccountId: "acc",
    });
    expect(vi.mocked(v2HttpClient.post).mock.calls[0][0]).toBe(
      `${base}/preview`,
    );
    await cashflowImportApi.downloadTemplate({
      sourceType: "BANK",
      accountId: "acc",
    });
    expect(v2HttpClient.get).toHaveBeenLastCalledWith(`${base}/template`, {
      params: { bankAccountId: "acc" },
      responseType: "blob",
    });
    await cashflowImportApi.listBatches(
      { sourceType: "CASH", accountId: "cb" },
      2,
      20,
    );
    expect(v2HttpClient.get).toHaveBeenLastCalledWith(`${base}/batches`, {
      params: { cashBookId: "cb", page: 2, pageSize: 20 },
    });
    await cashflowImportApi.findGaps({ sourceType: "BANK", accountId: "acc" });
    expect(v2HttpClient.get).toHaveBeenLastCalledWith(`${base}/gaps`, {
      params: { bankAccountId: "acc" },
    });
    await cashflowImportApi.downloadBatchFile("lo", "f");
    expect(v2HttpClient.get).toHaveBeenLastCalledWith(
      `${base}/batches/lo/files/f`,
      { responseType: "blob" },
    );
  });

  it("rollback gọi DELETE batch/:id", async () => {
    vi.mocked(v2HttpClient.delete).mockResolvedValue({
      data: { success: true, rolledBackCount: 2 },
    });
    const out = await cashflowImportApi.rollbackBatch("b1");
    expect(out.rolledBackCount).toBe(2);
    expect(v2HttpClient.delete).toHaveBeenCalledWith(
      "/api/v2/cashflow-vouchers-management/batch/b1",
    );
  });
});
