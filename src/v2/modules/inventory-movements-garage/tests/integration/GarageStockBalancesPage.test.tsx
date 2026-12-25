import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { GarageStockBalancesPage } from "../../pages/GarageStockBalancesPage";

const api = vi.hoisted(() => ({
  listVouchers: vi.fn(),
  voucherOptions: vi.fn(),
  getVoucher: vi.fn(),
  listBalances: vi.fn(),
  getBalanceStats: vi.fn(),
  balanceOptions: vi.fn(),
  listTransactions: vi.fn(),
}));
vi.mock("../../api/garageStockApi", () => ({
  garageStockApi: api,
  createGarageLedgerReadApi: () => ({}),
}));
vi.mock("../../api/garageWarehouseApi", async () => ({
  garageWarehouseApi: (
    await import("@/v2/core/inventory-movements/stockWarehouse.fixture")
  ).stockWarehouseApiFixture,
}));
const invoiceApi = vi.hoisted(() => ({
  listBalances: vi.fn(),
  listTransactions: vi.fn(),
  balanceOptions: vi.fn(),
  listLinks: vi.fn(),
  setLink: vi.fn(),
  rescan: vi.fn(),
}));
vi.mock("../../api/garageInvoiceStockApi", () => ({
  garageInvoiceStockApi: invoiceApi,
  garageInvoiceItemLinkApi: invoiceApi,
}));
vi.mock("@/v2/shared/hooks/useV2HasPermission", () => ({
  useV2HasPermission: () => true,
}));

describe("GarageStockBalancesPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Tab đang mở nằm trên URL: trả về mặc định để các ca không ảnh hưởng nhau
    window.history.replaceState(null, "", "/");
    api.listBalances.mockResolvedValue({
      items: [
        {
          id: "b1",
          branchId: null,
          itemCode: "SKU-01",
          itemName: "Lọc dầu",
          unit: "Cái",
          qtyOnHand: 5,
          avgCost: 100,
          inventoryValue: 500,
          updatedAt: "2026-01-01",
        },
      ],
      total: 1,
      summaries: {
        qtyOnHand: { total: 5, pageSubtotal: 5, cumulative: 5 },
        inventoryValue: { total: 500, pageSubtotal: 500, cumulative: 500 },
      },
      extraData: { tabCounts: {} },
    });
    api.getBalanceStats.mockResolvedValue({
      total: 1,
      groups: { stockState: { ALL: 1 } },
      metrics: { qtyOnHand: 5, inventoryValue: 500 },
    });
    api.listTransactions.mockResolvedValue({ items: [], total: 0 });
  });

  it("hiển thị số dư tồn và mở thẻ kho theo mã hàng", async () => {
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    render(
      <QueryClientProvider client={client}>
        <div className="h-[800px]">
          <GarageStockBalancesPage />
        </div>
      </QueryClientProvider>,
    );
    expect(await screen.findByText("Lọc dầu")).toBeTruthy();
    const tabs = screen.getAllByRole("tab");
    expect(tabs[0]).toHaveTextContent("Tất cả");
    expect(tabs[1]).toHaveTextContent("Còn hàng");
    expect(tabs[2]).toHaveTextContent("Hết hàng");
    expect(tabs[3]).toHaveTextContent("Tồn âm");
    expect(screen.getAllByTestId("tab-bar-stats-info").length).toBeGreaterThan(
      0,
    );
    expect(api.listBalances).toHaveBeenCalledWith(
      expect.anything(),
      "ALL",
      undefined,
    );
    fireEvent.click(screen.getAllByRole("button", { name: "Xem chi tiết" })[0]);
    await waitFor(() =>
      expect(api.listTransactions).toHaveBeenCalledWith(
        "SKU-01",
        1,
        200,
        "WEIGHTED_AVG",
        undefined,
        undefined,
      ),
    );
  });

  it("gắn số đếm vào từng tab có số > 0, số 0 ẩn trên tab PAGE", async () => {
    api.listBalances.mockResolvedValue({ items: [], total: 0 });
    api.getBalanceStats.mockResolvedValue({
      total: 6,
      groups: {
        stockState: { ALL: 6, IN_STOCK: 4, OUT_OF_STOCK: 2, NEGATIVE: 0 },
      },
      metrics: {},
    });
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    render(
      <QueryClientProvider client={client}>
        <div className="h-[800px]">
          <GarageStockBalancesPage />
        </div>
      </QueryClientProvider>,
    );
    const tab = (name: string) =>
      screen.getAllByRole("tab").find((el) => el.textContent?.includes(name))!;
    await waitFor(() =>
      expect(within(tab("Tất cả")).getByText("6")).toBeTruthy(),
    );
    expect(within(tab("Còn hàng")).getByText("4")).toBeTruthy();
    expect(within(tab("Hết hàng")).getByText("2")).toBeTruthy();
    expect(within(tab("Tồn âm")).queryByText("0")).toBeNull();
  });

  it("có tab Kho hóa đơn và Ghép dòng hóa đơn; tab ghép mặc định lọc dòng chờ của hóa đơn đã ghép", async () => {
    invoiceApi.listLinks.mockResolvedValue({
      items: [
        {
          id: "line-1",
          invoiceNo: "0001234",
          invoiceDate: "2026-12-20",
          direction: "IN",
          description: "Má phanh trước",
          unit: "Bộ",
          qty: 4,
          unitPrice: 250000,
          status: "PENDING",
          itemCode: null,
        },
      ],
      total: 1,
      statusCounts: { PENDING: 1 },
    });
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    render(
      <QueryClientProvider client={client}>
        <div className="h-[800px]">
          <GarageStockBalancesPage />
        </div>
      </QueryClientProvider>,
    );
    const tab = (name: string) =>
      screen.getAllByRole("tab").find((el) => el.textContent?.includes(name))!;
    expect(tab("Kho hóa đơn")).toBeTruthy();
    fireEvent.click(tab("Ghép dòng hóa đơn"));
    expect(await screen.findByText("Má phanh trước")).toBeTruthy();
    const [query, scope] = invoiceApi.listLinks.mock.calls[0];
    expect(scope).toBe("garage");
    expect(query.columnFilters.status).toEqual(["PENDING", "SHORT"]);
    expect(screen.getByRole("button", { name: /Quét lại/ })).toBeTruthy();
  });

  it("tab Danh mục kho mở modal sửa; lọc tồn theo kho gọi API kèm kho", async () => {
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    render(
      <QueryClientProvider client={client}>
        <div className="h-[800px]">
          <GarageStockBalancesPage />
        </div>
      </QueryClientProvider>,
    );
    fireEvent.click(await screen.findByRole("combobox", { name: "Kho" }));
    fireEvent.click(await screen.findByText("Kho xưởng · Phú Quốc"));
    await waitFor(() =>
      expect(api.listBalances).toHaveBeenLastCalledWith(
        expect.anything(),
        "ALL",
        "w-shop",
      ),
    );
    expect(api.getBalanceStats).toHaveBeenLastCalledWith("w-shop");

    fireEvent.click(
      screen
        .getAllByRole("tab")
        .find((el) => el.textContent?.includes("Danh mục kho"))!,
    );
    fireEvent.click(await screen.findByRole("button", { name: "Thêm kho" }));
    expect(await screen.findByLabelText("Mục đích")).toBeTruthy();
  });
});
