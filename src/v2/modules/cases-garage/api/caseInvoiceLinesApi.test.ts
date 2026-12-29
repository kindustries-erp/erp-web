import { describe, expect, it, vi } from "vitest";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import { listInvoiceStockPicks } from "./caseInvoiceLinesApi";

vi.mock("@/v2/shared/api/v2HttpClient", () => ({
  v2HttpClient: { get: vi.fn(), put: vi.fn(), post: vi.fn() },
}));

describe("listInvoiceStockPicks", () => {
  it("đọc các món còn tồn trong kho hóa đơn, xếp theo tên", async () => {
    const items = [{ itemCode: "HD-1", itemName: "Lọc dầu" }];
    vi.mocked(v2HttpClient.get).mockResolvedValue({ data: { items } } as never);
    await expect(listInvoiceStockPicks()).resolves.toEqual(items);
    expect(v2HttpClient.get).toHaveBeenCalledWith(
      "/api/v2/inventory-movements-garage-invoice-ledger/balances",
      { params: { stockTab: "IN_STOCK", pageSize: 200, sort: "itemName" } },
    );
  });
});
