import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  debtGroupRow,
  debtsAnalyticsFixture,
} from "@/v2/modules/debts-garage/test/debtsGarage.fixtures";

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
// jsdom không có canvas nên không vẽ biểu đồ thật
vi.mock("react-chartjs-2", () => ({
  Chart: () => null,
  Line: () => null,
  Bar: () => null,
  Doughnut: () => null,
}));
vi.mock("@/v2/shared/hooks/useViewport", () => ({
  useViewport: () => ({ isMobile: false, isDesktop: true, isTablet: false }),
}));
vi.mock("@/v2/modules/debts-garage/api/debtsGarageApi", async (orig) => {
  const actual =
    await orig<typeof import("@/v2/modules/debts-garage/api/debtsGarageApi")>();
  return { ...actual, debtsGarageApi: { ...actual.debtsGarageApi, ...api } };
});

vi.mock("@/v2/modules/debts-garage/api/debtsGarageExportApi", async (orig) => ({
  ...(await orig<object>()),
  debtsGarageExportApi: () => ({
    startBackgroundExport: vi.fn(),
    listBackgroundHistory: vi.fn().mockResolvedValue({ items: [], total: 0 }),
    downloadBackgroundFile: vi.fn(),
  }),
}));

import { GarageCashflowDebtsPage } from "./GarageCashflowDebtsPage";

// Trang gộp kiểm quyền GARAGE_DEBTS READ; các test này kiểm hành vi công nợ nên cho qua.
vi.mock("@/v2/shared/hooks/useV2HasPermission", () => ({
  useV2HasPermission: () => true,
}));
import { V2SelectionSummaryFooter } from "@/v2/shared/components/molecules/v2-selection-summary";

const renderPage = () =>
  render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <GarageCashflowDebtsPage />
      {/* Chip tổng các dòng đã chọn nằm ở status bar của app */}
      <V2SelectionSummaryFooter />
    </QueryClientProvider>,
  );

const summary = (total: number) => ({
  total,
  pageSubtotal: total,
  cumulative: total,
});

describe("Công nợ trong Thu chi & công nợ", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.history.replaceState(null, "", "/cashflow-garage?tab=overview");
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
    fireEvent.click(
      screen.getByRole("tab", { name: new RegExp("^\\s*Công nợ phải thu") }),
    );
    expect((await screen.findAllByText("30A12345")).length).toBeGreaterThan(0);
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

  it("tab Phải trả: gọi PAYABLE, có cột Phải trả NCC và Phải trả HH", async () => {
    renderPage();
    fireEvent.click(
      screen.getByRole("tab", { name: new RegExp("^\\s*Công nợ phải trả") }),
    );
    expect((await screen.findAllByText("51K99999")).length).toBeGreaterThan(0);
    await waitFor(() =>
      expect(api.list).toHaveBeenCalledWith("PAYABLE", expect.anything(), {
        groupBy: "vehicle",
        scope: "outstanding",
      }),
    );
    expect(screen.getAllByText("Phải trả NCC").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Phải trả HH").length).toBeGreaterThan(0);
    expect(screen.queryByText("Phải thu BH")).toBeNull();
  });

  it("bấm biển số ở tab Phải thu mở drawer xe", async () => {
    api.cases.mockResolvedValue({ items: [], total: 0, extra: null });
    renderPage();
    fireEvent.click(
      screen.getByRole("tab", { name: new RegExp("^\\s*Công nợ phải thu") }),
    );
    fireEvent.click((await screen.findAllByText("30A12345"))[0]);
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
    fireEvent.click(
      screen.getByRole("tab", { name: new RegExp("^\\s*Công nợ phải thu") }),
    );
    expect((await screen.findAllByText("30A12345")).length).toBeGreaterThan(0);
    const toggle = screen.getAllByRole("button", {
      name: new RegExp("^\\s*Xem theo"),
    })[0];
    expect(toggle).toHaveTextContent("Xe • Còn nợ");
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
    fireEvent.click(
      screen.getByRole("tab", { name: new RegExp("^\\s*Công nợ phải thu") }),
    );
    expect((await screen.findAllByText("30A12345")).length).toBeGreaterThan(0);

    // checkbox đầu là chọn tất cả; checkbox thứ hai là dòng đầu tiên
    const rowCheckbox = screen.getAllByRole("checkbox")[1];
    fireEvent.click(rowCheckbox);

    const chip = screen.getByRole("button", {
      name: "Xem tổng các dòng đã chọn",
    });
    expect(chip).toHaveTextContent("Đã chọn 1");
    fireEvent.click(chip);
    expect(
      (await screen.findAllByText("Tổng 1 dòng đã chọn")).length,
    ).toBeGreaterThan(0);

    fireEvent.click(
      screen.getByRole("tab", { name: new RegExp("^\\s*Công nợ phải trả") }),
    );
    expect((await screen.findAllByText("51K99999")).length).toBeGreaterThan(0);
    expect(
      screen.queryByRole("button", {
        name: new RegExp("^\\s*Xem tổng các dòng đã chọn"),
      }),
    ).toBeNull();
  });

  it("nút Xuất Excel ở tab Phải trả mở drawer chọn sẵn Phải trả", async () => {
    renderPage();
    fireEvent.click(
      screen.getByRole("tab", { name: new RegExp("^\\s*Công nợ phải trả") }),
    );
    expect((await screen.findAllByText("51K99999")).length).toBeGreaterThan(0);
    fireEvent.click(screen.getByTestId("debts-garage-export"));
    expect(
      await screen.findByText("Xuất Excel công nợ garage"),
    ).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: /Phải trả/ })).toBeChecked();
  });
});
