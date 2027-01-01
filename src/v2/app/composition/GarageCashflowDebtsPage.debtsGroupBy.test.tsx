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

import { GarageCashflowDebtsPage } from "./GarageCashflowDebtsPage";

// Trang gộp kiểm quyền GARAGE_DEBTS READ; các test này kiểm hành vi công nợ nên cho qua.
vi.mock("@/v2/shared/hooks/useV2HasPermission", () => ({
  useV2HasPermission: () => true,
}));

const renderPage = () =>
  render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <GarageCashflowDebtsPage />
    </QueryClientProvider>,
  );

const pick = (label: string) => {
  fireEvent.click(screen.getByTestId("debt-group-by-select"));
  const options = screen.getAllByText(label);
  fireEvent.click(options[options.length - 1]);
};

const pickFromPopover = (label: string) => {
  const toggle = screen.getAllByRole("button", {
    name: new RegExp("^\\s*Xem theo"),
    hidden: true,
  })[0];
  fireEvent.click(toggle);
  fireEvent.click(screen.getByRole("option", { name: new RegExp(label) }));
};

const metric = (v: number) => ({ total: v, pageSubtotal: v, cumulative: v });

describe("Công nợ trong Thu chi & công nợ — Xem theo", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.history.replaceState(null, "", "/cashflow-garage?tab=overview");
    api.analytics.mockResolvedValue(debtsAnalyticsFixture);
    api.options.mockResolvedValue({ items: [], total: 0, next: null });
    api.cases.mockResolvedValue({ items: [], total: 0, extra: null });
    api.list.mockResolvedValue({
      items: [debtGroupRow()],
      total: 1,
      summaries: { balanceAmount: metric(10_000_000) },
    });
  });

  it("mặc định Xem theo Xe; URL có groupBy=customer thì mở theo khách hàng", async () => {
    window.history.replaceState(
      null,
      "",
      "/cashflow-garage?tab=overview&groupBy=customer",
    );
    renderPage();
    expect(await screen.findByTestId("debts-overview-tab")).toBeInTheDocument();
    expect(screen.getByTestId("debt-group-by-select")).toHaveAttribute(
      "data-value",
      "customer",
    );
    expect(api.analytics).toHaveBeenCalledWith("customer");
  });

  it("chọn Khách hàng ở Tổng quan: gọi analytics theo khách và ghi URL", async () => {
    renderPage();
    await screen.findByTestId("debts-overview-tab");
    pick("Khách hàng");
    await waitFor(() =>
      expect(api.analytics).toHaveBeenLastCalledWith("customer"),
    );
    expect(window.location.search).toContain("groupBy=customer");
  });

  it("chọn Đối tượng ở tab Phải thu qua popover: bảng tải lại từ trang 1 theo party", async () => {
    renderPage();
    fireEvent.click(
      screen.getByRole("tab", { name: new RegExp("^\\s*Công nợ phải thu") }),
    );
    expect((await screen.findAllByText("30A12345")).length).toBeGreaterThan(0);
    // Panel Tổng quan còn mount nhưng ẩn; tab bảng không có nút "Xem theo" riêng.
    expect(
      screen.getByTestId("debt-group-by-select").closest('[role="tabpanel"]'),
    ).toHaveAttribute("aria-hidden", "true");
    pickFromPopover("Đối tượng");
    await waitFor(() =>
      expect(api.list).toHaveBeenLastCalledWith(
        "RECEIVABLE",
        expect.objectContaining({ page: 1 }),
        { groupBy: "party", scope: "outstanding" },
      ),
    );
  });

  it("đổi cách xem thì đóng drawer nhóm đang mở", async () => {
    renderPage();
    fireEvent.click(
      screen.getByRole("tab", { name: new RegExp("^\\s*Công nợ phải thu") }),
    );
    fireEvent.click((await screen.findAllByText("30A12345"))[0]);
    expect(await screen.findByTestId("debt-group-drawer")).toBeInTheDocument();
    pickFromPopover("Khách hàng");
    await waitFor(() =>
      expect(screen.queryByTestId("debt-group-drawer")).toBeNull(),
    );
    expect(window.location.search).toContain("groupBy=customer");
  });
});
