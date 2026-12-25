import { beforeEach, describe, expect, it, vi } from "vitest";
import { garageStockTransferApi } from "./garageStockTransferApi";
import { garageWarehouseApi } from "./garageWarehouseApi";

const http = vi.hoisted(() => ({
  get: vi.fn(),
  post: vi.fn(),
  patch: vi.fn(),
  delete: vi.fn(),
}));
vi.mock("@/v2/shared/api/v2HttpClient", () => ({ v2HttpClient: http }));

const reply = { data: { data: { id: "x1" }, items: [{ id: "x1" }] } };
const TRANSFERS = "/api/v2/inventory-movements-garage-transfers";

describe("API kho và điều chuyển Garage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.values(http).forEach((fn) => fn.mockResolvedValue(reply));
  });

  it("đọc danh mục kho và phân bổ một mã hàng", async () => {
    expect(await garageWarehouseApi.list()).toEqual([{ id: "x1" }]);
    await garageWarehouseApi.ofItem("PT/01");
    expect(http.get).toHaveBeenLastCalledWith(
      "/api/v2/inventory-movements-garage-ledger/item-warehouses",
      { params: { itemCode: "PT/01" } },
    );
  });

  it("gửi, nhận, hủy phiếu điều chuyển đúng endpoint", async () => {
    await garageStockTransferApi.send("x1");
    expect(http.post).toHaveBeenLastCalledWith(`${TRANSFERS}/x1/send`);
    await garageStockTransferApi.post("x1");
    expect(http.post).toHaveBeenLastCalledWith(`${TRANSFERS}/x1/post`);
    await garageStockTransferApi.cancel("x1", "nhầm kho");
    expect(http.post).toHaveBeenLastCalledWith(`${TRANSFERS}/x1/cancel`, {
      reason: "nhầm kho",
    });
  });
});
