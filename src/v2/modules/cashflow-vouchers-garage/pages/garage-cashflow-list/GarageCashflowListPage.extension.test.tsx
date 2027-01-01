import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { UseGarageCashflowExtension } from "./GarageCashflowListPage.extension";

const api = vi.hoisted(() => ({
  list: vi.fn(),
  options: vi.fn(),
  dashboard: vi.fn(),
  stats: vi.fn(),
}));

vi.mock("@/modules/auth/domain/authStore", () => ({
  useAuthStore: (selector?: (s: object) => unknown) => {
    const state = {
      effectivePermissions: [
        { collection: "garage_cashflow", actions: ["read", "create"] },
      ],
      accessToken: "token",
    };
    return selector ? selector(state) : state;
  },
}));
vi.mock("../../api/garageCashflowApi", async (orig) => {
  const actual = await orig<typeof import("../../api/garageCashflowApi")>();
  return {
    ...actual,
    garageCashflowApi: { ...actual.garageCashflowApi, ...api },
  };
});
vi.mock("./overview/GarageCashflowOverviewTab", () => ({
  GarageCashflowOverviewTab: (props: {
    onOpenMonth: (month: string) => void;
  }) => (
    <div data-testid="cashflow-overview">
      <button onClick={() => props.onOpenMonth("2026-11")}>T11</button>
    </div>
  ),
}));

import { GarageCashflowListPage } from "./GarageCashflowListPage";

const overviewRefresh = vi.hoisted(() => vi.fn());
const useExtension: UseGarageCashflowExtension = ({ activeKey }) => ({
  tabs: [
    {
      key: "receivable",
      label: "Phải thu",
      kind: "dashboard",
      content: <div data-testid="debts-tab" />,
    },
  ],
  actions: activeKey === "receivable" ? <button>Xem theo (nợ)</button> : null,
  overlays: <div data-testid="debts-overlay" />,
  overview: {
    section: <div data-testid="debts-overview" />,
    tooltipRows: [],
    sharedParams: [],
    onRefresh: overviewRefresh,
  },
});

const renderAt = (url: string, withExtension = true) => {
  window.history.replaceState(null, "", url);
  return render(
    <QueryClientProvider client={new QueryClient()}>
      <GarageCashflowListPage
        useExtension={withExtension ? useExtension : undefined}
      />
    </QueryClientProvider>,
  );
};

describe("GarageCashflowListPage – tab công nợ gắn thêm", () => {
  beforeEach(() => {
    window.sessionStorage.clear();
    api.list.mockResolvedValue({
      items: [],
      pagination: {
        page: 1,
        pageSize: 20,
        total: 0,
        totalPages: 0,
        next: null,
        previous: null,
      },
      summaries: {},
    });
  });

  it("mặc định mở Phiếu thu chi và có nút tạo phiếu, không có nút công nợ", () => {
    renderAt("/cashflow-garage");
    expect(screen.getByTestId("garage-cashflow-create")).toBeInTheDocument();
    expect(screen.queryByText("Xem theo (nợ)")).toBeNull();
    expect(screen.getByTestId("debts-overlay")).toBeInTheDocument();
  });

  it("?tab=receivable mở tab công nợ: nút công nợ thay nút tạo phiếu", () => {
    renderAt("/cashflow-garage?tab=receivable");
    expect(screen.getByTestId("debts-tab")).toBeInTheDocument();
    expect(screen.getByText("Xem theo (nợ)")).toBeInTheDocument();
    expect(screen.queryByTestId("garage-cashflow-create")).toBeNull();
  });

  it("bấm chip công nợ ghi ?tab= lên URL để rời trang quay lại vẫn giữ", () => {
    renderAt("/cashflow-garage");
    fireEvent.click(screen.getByText("Phải thu"));
    expect(window.location.search).toContain("tab=receivable");
  });

  it("không có phần mở rộng thì không có chip công nợ; ?tab lạ về mặc định", () => {
    renderAt("/cashflow-garage?tab=receivable", false);
    expect(screen.queryByText("Phải thu")).toBeNull();
    expect(screen.getByTestId("garage-cashflow-create")).toBeInTheDocument();
  });

  it("?tab=vouchers hiển thị nút View Mode dropdown; tab Thu chi đứng ngay sau Tổng quan, tab ghép thêm ở sau", () => {
    renderAt("/cashflow-garage?tab=vouchers");
    const btn = screen.getByRole("button", { name: /Chế độ xem/i });
    expect(btn).toBeInTheDocument();
    expect(btn).toHaveTextContent("Tổng quan");

    const tabs = screen.getAllByRole("tab");
    expect(tabs.map((el) => el.textContent)).toEqual([
      expect.stringContaining("Tổng quan"),
      expect.stringContaining("Thu chi"),
      expect.stringContaining("Phải thu"),
    ]);
  });

  it("?tab=overview hiện nút Làm mới (ẩn ở tab vouchers) và bấm Làm mới gọi invalidate + extension.overview.onRefresh", async () => {
    overviewRefresh.mockReset();
    window.history.replaceState(null, "", "/cashflow-garage?tab=overview");
    const qc = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    const spy = vi.spyOn(qc, "invalidateQueries");
    render(
      <QueryClientProvider client={qc}>
        <GarageCashflowListPage useExtension={useExtension} />
      </QueryClientProvider>,
    );

    const reloadBtn = screen.getByTestId("cashflow-garage-overview-reload");
    await waitFor(() => expect(reloadBtn).not.toBeDisabled());
    fireEvent.click(reloadBtn);
    expect(spy).toHaveBeenCalledWith({
      queryKey: ["v2", "cashflow-vouchers-garage"],
    });
    expect(overviewRefresh).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("tab", { name: /Thu chi/ }));
    expect(screen.queryByTestId("cashflow-garage-overview-reload")).toBeNull();
  });

  it("bấm một tháng trên biểu đồ: sang tab Thu chi, lọc đúng tháng và phiếu đã thu, đã chi", async () => {
    renderAt("/cashflow-garage?tab=overview");
    fireEvent.click(await screen.findByText("T11"));
    await waitFor(() => expect(api.list).toHaveBeenCalled());
    expect(window.location.search).toContain("tab=vouchers");
    expect(api.list.mock.lastCall?.[0]).toMatchObject({
      dateRanges: { transDate: { from: "2026-11-01", to: "2026-11-30" } },
      columnFilters: { status: ["PAID"] },
    });
  });
});
