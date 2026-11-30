import { beforeEach, describe, expect, it, vi } from "vitest";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import { casesApi } from "./casesApi";

vi.mock("@/v2/shared/api/v2HttpClient", () => ({
  v2HttpClient: { get: vi.fn(), patch: vi.fn(), post: vi.fn() },
}));

const get = vi.mocked(v2HttpClient.get);
const patch = vi.mocked(v2HttpClient.patch);
const BASE = "/api/v2/cases-garage";
const BRANCH = { headers: { "x-erp-branch-id": "b1" } };

describe("casesApi", () => {
  beforeEach(() => {
    get.mockReset().mockResolvedValue({ data: {} } as never);
    patch.mockReset().mockResolvedValue({ data: { message: "ok" } } as never);
  });

  it("list bỏ tham số rỗng và gửi chi nhánh", async () => {
    await casesApi.list(
      { page: 2, search: "", column_filters: '{"status":["COMPLETED"]}' },
      "b1",
    );
    expect(get).toHaveBeenCalledWith(BASE, {
      params: { page: 2, column_filters: '{"status":["COMPLETED"]}' },
      ...BRANCH,
    });
  });

  it("detail, detailByCode, customerCases gọi đúng đường dẫn", async () => {
    await casesApi.detail("c1");
    expect(get).toHaveBeenLastCalledWith(`${BASE}/c1`, {});
    await casesApi.detailByCode("GR/1", "b1");
    expect(get).toHaveBeenLastCalledWith(`${BASE}/by-code/GR%2F1`, BRANCH);
    await casesApi.customerCases("c1", { pageSize: 10 });
    expect(get).toHaveBeenLastCalledWith(`${BASE}/c1/customer-cases`, {
      params: { pageSize: 10 },
    });
  });

  it("configOptions không gửi chi nhánh", async () => {
    await casesApi.configOptions();
    expect(get).toHaveBeenCalledWith(`${BASE}/config-options`, {});
  });

  it("columnOptions đổi pagination sang dạng của bảng V2", async () => {
    const items = [{ label: "A", value: "a" }];
    get.mockResolvedValue({
      data: { items, pagination: { total: 21, next: 2 } },
    } as never);
    await expect(
      casesApi.columnOptions({ column: "licensePlate", search: "" }),
    ).resolves.toEqual({ items, total: 21, next: 2 });
    expect(get).toHaveBeenCalledWith(`${BASE}/column-options`, {
      params: { column: "licensePlate" },
    });
  });

  it("updateConfig giữ nguyên null và chuỗi rỗng trong body", async () => {
    const payload = {
      classification: null,
      internalNotes: "",
      excludeFromDebt: false,
    };
    await casesApi.updateConfig("c1", payload, "b1");
    expect(patch).toHaveBeenCalledWith(`${BASE}/c1/config`, payload, BRANCH);
  });
});
