import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { GarageStockVouchersPage } from "../../pages/GarageStockVouchersPage";

const stockApi = vi.hoisted(() => ({
  listVouchers: vi.fn(),
  getVoucherStats: vi.fn(),
  voucherOptions: vi.fn(),
  getVoucher: vi.fn(),
  listBalances: vi.fn(),
  listTransactions: vi.fn(),
}));
const receiptApi = vi.hoisted(() => ({
  list: vi.fn(),
  options: vi.fn(),
  get: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  remove: vi.fn(),
  nextCode: vi.fn(),
}));

vi.mock("../../api/garageStockApi", () => ({
  garageStockApi: stockApi,
  createGarageLedgerReadApi: () => ({}),
}));
vi.mock("../../purchase-receipts/api/garageGoodsReceiptsApi", () => ({
  garageGoodsReceiptsV2Api: receiptApi,
}));
const deniedResources = vi.hoisted(() => new Set<string>());
vi.mock("@/v2/shared/hooks/useV2HasPermission", () => ({
  useV2HasPermission: () => true,
  useV2PermissionChecker: () => (req?: { collection: string }) =>
    !req || !deniedResources.has(req.collection),
}));

const row = (over: object) => ({
  id: "r1",
  type: "ISSUE",
  voucherNo: "PX-001",
  voucherDate: "2026-01-01",
  status: "POSTED",
  partnerName: "Khách A",
  branchId: null,
  totalAmount: 1000,
  remarks: null,
  createdAt: "2026-01-01",
  ...over,
});

const renderPage = () => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      <div className="h-[800px]">
        <GarageStockVouchersPage />
      </div>
    </QueryClientProvider>,
  );
};

describe("GarageStockVouchersPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    deniedResources.clear();
    window.history.replaceState(null, "", "/garage-stock-vouchers");
    stockApi.getVoucherStats.mockResolvedValue({
      total: 0,
      groups: {},
      metrics: {},
    });
    stockApi.listVouchers.mockResolvedValue({
      items: [
        row({}),
        row({ id: "r2", type: "PURCHASE_RECEIPT", voucherNo: "PN-009" }),
      ],
      total: 2,
    });
    stockApi.voucherOptions.mockResolvedValue({
      items: [],
      total: 0,
      next: null,
    });
    stockApi.getVoucher.mockResolvedValue({
      id: "r1",
      voucherNo: "PX-001",
      voucherDate: "2026-01-01",
      status: "POSTED",
      partnerName: "Khách A",
      remarks: null,
      lines: [],
    });
    receiptApi.options.mockResolvedValue({ items: [], total: 0, next: null });
  });

  it("gộp mọi loại phiếu vào một danh sách qua API chứng từ kho", async () => {
    renderPage();
    expect(await screen.findByText("PX-001")).toBeTruthy();
    expect(screen.getByText("PN-009")).toBeTruthy();
    expect(stockApi.listVouchers).toHaveBeenCalled();
    expect(receiptApi.list).not.toHaveBeenCalled();
  });

  it("mở drawer chỉ đọc cho phiếu xuất", async () => {
    renderPage();
    await screen.findByText("PX-001");
    fireEvent.click(screen.getAllByRole("button", { name: "Xem chi tiết" })[0]);
    await waitFor(() =>
      expect(stockApi.getVoucher).toHaveBeenCalledWith("ISSUE", "r1"),
    );
  });

  it("không mở chi tiết phiếu xuất khi thiếu quyền xem phiếu xuất", async () => {
    deniedResources.add("garage_stock_issues");
    renderPage();
    fireEvent.click(await screen.findByText("PX-001"));
    expect(stockApi.getVoucher).not.toHaveBeenCalled();
  });

  it("gắn số phiếu theo loại vào tab có số > 0; Tất cả là tổng", async () => {
    stockApi.getVoucherStats.mockResolvedValue({
      total: 8,
      groups: {
        type: {
          PURCHASE_RECEIPT: 5,
          ISSUE: 3,
          OTHER_RECEIPT: 0,
          ADJUSTMENT: 0,
        },
      },
      metrics: {},
    });
    renderPage();
    const tabsWithBadge = (n: string) =>
      screen
        .getAllByRole("tab")
        .filter((el) => within(el).queryByText(n) !== null);
    await waitFor(() => expect(tabsWithBadge("8")).toHaveLength(1));
    expect(tabsWithBadge("5")).toHaveLength(1);
    expect(tabsWithBadge("3")).toHaveLength(1);
    expect(tabsWithBadge("0")).toHaveLength(0);
  });

  it("mở phiếu nhập mua hàng bằng ?receipt= (drawer đầy đủ của core)", async () => {
    window.history.replaceState(null, "", "/garage-stock-vouchers?receipt=r2");
    receiptApi.get.mockResolvedValue({
      id: "r2",
      receiptNo: "PN-009",
      receiptDate: "2026-01-01",
      status: "POSTED",
      lines: [],
    });
    renderPage();
    await waitFor(() => expect(receiptApi.get).toHaveBeenCalledWith("r2"));
  });
});
