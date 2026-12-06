import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  debtGroupRow,
  debtsAnalyticsFixture,
} from "../../test/debtsGarage.fixtures";

const api = vi.hoisted(() => ({
  list: vi.fn(),
  options: vi.fn(),
  analytics: vi.fn(),
  horizonCases: vi.fn(),
  cases: vi.fn(),
}));

// Factory không import module khác (tránh vòng import với authStore làm treo vitest)
vi.mock("@/modules/auth/domain/authStore", () => ({
  useAuthStore: (selector?: (s: object) => unknown) => {
    const state = {
      effectivePermissions: [{ collection: "garage_debts", actions: ["read"] }],
      accessToken: "token",
    };
    return selector ? selector(state) : state;
  },
}));
vi.mock("@/v2/shared/hooks/useViewport", () => ({
  useViewport: () => ({ isMobile: false, isDesktop: true, isTablet: false }),
}));
vi.mock("../../api/debtsGarageApi", async (orig) => {
  const actual = await orig<typeof import("../../api/debtsGarageApi")>();
  return { ...actual, debtsGarageApi: { ...actual.debtsGarageApi, ...api } };
});

vi.mock("../../api/debtsGarageExportApi", async (orig) => ({
  ...(await orig<object>()),
  debtsGarageExportApi: () => ({
    startBackgroundExport: vi.fn(),
    listBackgroundHistory: vi.fn().mockResolvedValue({ items: [], total: 0 }),
    downloadBackgroundFile: vi.fn(),
  }),
}));

import { GarageDebtsListPage } from "./GarageDebtsListPage";
import { V2SelectionSummaryFooter } from "@/v2/shared/components/molecules/v2-selection-summary";

const renderPage = () =>
  render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <GarageDebtsListPage />
      {/* Chip tổng các dòng đã chọn nằm ở status bar của app */}
      <V2SelectionSummaryFooter />
    </QueryClientProvider>,
  );

const summary = (total: number) => ({
  total,
  pageSubtotal: total,
  cumulative: total,
});

describe("GarageDebtsListPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.history.replaceState(null, "", "/garage-debts-v2");
    api.analytics.mockResolvedValue(debtsAnalyticsFixture);
    api.options.mockResolvedValue({ items: [], total: 0, next: null });
    api.list.mockImplementation((direction: string) =>
      Promise.resolve({
        items: [
          direction === "RECEIVABLE"
            ? debtGroupRow()
            : debtGroupRow({
                groupKey: "51K99999",
                groupLabel: "51K99999",
                supplierBalance: 3_000_000,
              }),
        ],
        total: 1,
        summaries: {
          balanceAmount: summary(
            direction === "RECEIVABLE" ? 10_000_000 : 3_000_000,
          ),
        },
      }),
    );
  });

  it("mặc định mở Tổng quan, chưa gọi danh sách", async () => {
    renderPage();
    expect(await screen.findByTestId("debts-overview-tab")).toBeInTheDocument();
    expect(api.analytics).toHaveBeenCalledWith("vehicle");
    expect(api.list).not.toHaveBeenCalled();
  });

  it("tab Phải thu: gọi RECEIVABLE theo xe, gửi summaryKeys tiền, hiện dòng và tổng", async () => {
    renderPage();
    fireEvent.click(screen.getByRole("tab", { name: "Phải thu" }));
    expect(await screen.findByText("30A12345")).toBeInTheDocument();
    expect(api.list).toHaveBeenCalledWith(
      "RECEIVABLE",
      expect.objectContaining({
        summaryKeys: expect.arrayContaining([
          "balanceAmount",
          "customerBalance",
          "agingOver90",
        ]),
      }),
      { groupBy: "vehicle", scope: "outstanding" },
    );
    expect((await screen.findAllByText(/10\.000\.000/)).length).toBeGreaterThan(
      0,
    );
  });

  it("tab Phải trả: gọi PAYABLE, có cột Nhà cung cấp và Hoa hồng", async () => {
    renderPage();
    fireEvent.click(screen.getByRole("tab", { name: "Phải trả" }));
    expect(await screen.findByText("51K99999")).toBeInTheDocument();
    await waitFor(() =>
      expect(api.list).toHaveBeenCalledWith("PAYABLE", expect.anything(), {
        groupBy: "vehicle",
        scope: "outstanding",
      }),
    );
    expect(screen.getAllByText("Nhà cung cấp").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Hoa hồng").length).toBeGreaterThan(0);
    expect(screen.queryByText("Bảo hiểm")).toBeNull();
  });

  it("bấm biển số ở tab Phải thu mở drawer xe", async () => {
    api.cases.mockResolvedValue({ items: [], total: 0, extra: null });
    renderPage();
    fireEvent.click(screen.getByRole("tab", { name: "Phải thu" }));
    fireEvent.click(await screen.findByText("30A12345"));
    await waitFor(() =>
      expect(api.cases).toHaveBeenCalledWith(
        "RECEIVABLE",
        "30A12345",
        expect.anything(),
        { groupBy: "vehicle" },
      ),
    );
    expect(await screen.findByTestId("debt-group-drawer")).toBeInTheDocument();
  });

  it("mặc định Còn nợ; chọn Tất cả thì bảng tải lại từ trang 1 với scope all", async () => {
    renderPage();
    fireEvent.click(screen.getByRole("tab", { name: "Phải thu" }));
    expect(await screen.findByText("30A12345")).toBeInTheDocument();
    const toggle = screen.getByRole("button", { name: "Hiển thị" });
    expect(toggle).toHaveTextContent("Còn nợ");
    fireEvent.click(toggle);
    fireEvent.click(screen.getByRole("option", { name: /Tất cả/ }));
    await waitFor(() =>
      expect(api.list).toHaveBeenLastCalledWith(
        "RECEIVABLE",
        expect.objectContaining({ page: 1 }),
        { groupBy: "vehicle", scope: "all" },
      ),
    );
  });

  it("chọn dòng ở Phải thu hiện chip tổng; sang Phải trả thì không mang lựa chọn", async () => {
    renderPage();
    fireEvent.click(screen.getByRole("tab", { name: "Phải thu" }));
    expect(await screen.findByText("30A12345")).toBeInTheDocument();

    // checkbox đầu là chọn tất cả; checkbox thứ hai là dòng đầu tiên
    const rowCheckbox = screen.getAllByRole("checkbox")[1];
    fireEvent.click(rowCheckbox);

    const chip = screen.getByRole("button", {
      name: "Xem tổng các dòng đã chọn",
    });
    expect(chip).toHaveTextContent("Đã chọn 1");
    fireEvent.click(chip);
    expect(await screen.findByText("Tổng 1 dòng đã chọn")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: "Phải trả" }));
    expect(await screen.findByText("51K99999")).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Xem tổng các dòng đã chọn" }),
    ).toBeNull();
  });

  it("nút Xuất Excel ở tab Phải trả mở drawer chọn sẵn Phải trả", async () => {
    renderPage();
    fireEvent.click(screen.getByRole("tab", { name: "Phải trả" }));
    expect(await screen.findByText("51K99999")).toBeInTheDocument();
    fireEvent.click(screen.getByTestId("debts-garage-export"));
    expect(
      await screen.findByText("Xuất Excel công nợ garage"),
    ).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: /Phải trả/ })).toBeChecked();
  });
});
