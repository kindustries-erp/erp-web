import { beforeEach, describe, expect, it, vi } from "vitest";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import { casesApi } from "./casesApi";

vi.mock("@/v2/shared/api/v2HttpClient", () => ({
  v2HttpClient: {
    get: vi.fn(),
    patch: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}));

const get = vi.mocked(v2HttpClient.get);
const patch = vi.mocked(v2HttpClient.patch);
const post = vi.mocked(v2HttpClient.post);
const put = vi.mocked(v2HttpClient.put);
const del = vi.mocked(v2HttpClient.delete);
const BASE = "/api/v2/cases-garage";
const BRANCH = { headers: { "x-erp-branch-id": "b1" } };

describe("casesApi", () => {
  beforeEach(() => {
    get.mockReset().mockResolvedValue({ data: {} } as never);
    patch.mockReset().mockResolvedValue({ data: { message: "ok" } } as never);
    for (const fn of [post, put, del])
      fn.mockReset().mockResolvedValue({ data: { message: "ok" } } as never);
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

  it("update gửi PATCH :id chỉ với field truyền vào", async () => {
    const payload = { licensePlate: "51K48931", diagnosis: null };
    await expect(casesApi.update("c1", payload, "b1")).resolves.toEqual({
      message: "ok",
    });
    expect(patch).toHaveBeenCalledWith(`${BASE}/c1`, payload, BRANCH);
  });

  it("addLine, replaceLine, removeLine gọi đúng method và đường dẫn dòng", async () => {
    const line = { productCode: "HH-1", quantity: 2, unitPrice: 1000 };
    await casesApi.addLine("c1", line, "b1");
    expect(post).toHaveBeenCalledWith(`${BASE}/c1/services`, line, BRANCH);
    await casesApi.replaceLine("c1", "l1", line, "b1");
    expect(put).toHaveBeenCalledWith(`${BASE}/c1/services/l1`, line, BRANCH);
    await casesApi.removeLine("c1", "l1", "b1");
    expect(del).toHaveBeenCalledWith(`${BASE}/c1/services/l1`, BRANCH);
  });

  it("revert gửi danh sách field, bỏ trống thì body rỗng", async () => {
    await casesApi.revert("c1", ["diagnosis"], "b1");
    expect(post).toHaveBeenLastCalledWith(
      `${BASE}/c1/revert`,
      { fields: ["diagnosis"] },
      BRANCH,
    );
    await casesApi.revert("c1");
    expect(post).toHaveBeenLastCalledWith(`${BASE}/c1/revert`, {}, {});
  });

  it("revertLine gọi :id/services/:lineId/revert", async () => {
    await casesApi.revertLine("c1", "l1", "b1");
    expect(post).toHaveBeenCalledWith(
      `${BASE}/c1/services/l1/revert`,
      {},
      BRANCH,
    );
  });

  it("columnOptions gửi từ khóa của bảng qua tableSearch", async () => {
    get.mockResolvedValue({
      data: { items: [], pagination: { total: 0, next: null } },
    } as never);
    await casesApi.columnOptions({ column: "statusName", tableSearch: "30A" });
    expect(get).toHaveBeenCalledWith(`${BASE}/column-options`, {
      params: { column: "statusName", tableSearch: "30A" },
    });
  });
});
