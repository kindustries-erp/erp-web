import { afterEach, describe, expect, it, vi } from "vitest";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import { financeInvoiceV2Api } from "./financeInvoiceV2Api";

describe("financeInvoiceV2Api", () => {
  afterEach(() => vi.restoreAllMocks());

  it("lists invoices from the v2 route", async () => {
    const get = vi
      .spyOn(v2HttpClient, "get")
      .mockResolvedValue({ data: { items: [], total: 0 } });
    await financeInvoiceV2Api.list({
      direction: "IN",
      page: 1,
      pageSize: 20,
    });
    expect(get).toHaveBeenCalledWith(
      "/api/v2/invoices",
      expect.objectContaining({ params: expect.any(Object) }),
    );
  });

  it("requests column options from the v2 route with a filters param", async () => {
    const get = vi.spyOn(v2HttpClient, "get").mockResolvedValue({
      data: { items: [], total: 0, next: null },
    });
    await financeInvoiceV2Api.getColumnOptions({
      column: "partner",
      search: "abc",
      page: 2,
      pageSize: 20,
      filters: '{"direction":["OUT"]}',
    });
    expect(get).toHaveBeenCalledWith("/api/v2/invoices/column-options", {
      params: {
        column: "partner",
        search: "abc",
        page: 2,
        pageSize: 20,
        filters: '{"direction":["OUT"]}',
      },
    });
  });

  it("gets, updates, removes via v2 routes and lists branches from /api/v2/branches", async () => {
    const get = vi
      .spyOn(v2HttpClient, "get")
      .mockResolvedValueOnce({ data: { data: { id: "inv-1" } } })
      .mockResolvedValueOnce({
        data: { items: [{ id: "b1", code: "PQ", name: "Phổ Quang" }] },
      });
    const patch = vi
      .spyOn(v2HttpClient, "patch")
      .mockResolvedValue({ data: { data: { id: "inv-1" } } });
    const del = vi
      .spyOn(v2HttpClient, "delete")
      .mockResolvedValue({ data: {} });

    const detail = await financeInvoiceV2Api.get("inv-1");
    const branches = await financeInvoiceV2Api.listBranches();
    await financeInvoiceV2Api.update("inv-1", {
      branchIds: ["b1"],
      notes: "x",
    });
    await financeInvoiceV2Api.remove("inv-1");

    expect(detail.id).toBe("inv-1");
    expect(get).toHaveBeenNthCalledWith(1, "/api/v2/invoices/inv-1");
    expect(get).toHaveBeenNthCalledWith(2, "/api/v2/branches", {
      params: { page: 1, pageSize: 200 },
    });
    expect(branches).toEqual([{ id: "b1", code: "PQ", name: "Phổ Quang" }]);
    expect(patch).toHaveBeenCalledWith("/api/v2/invoices/inv-1", {
      branchIds: ["b1"],
      notes: "x",
    });
    expect(del).toHaveBeenCalledWith("/api/v2/invoices/inv-1");
  });
});
