import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const auth = vi.hoisted(() => ({
  permissions: [] as { collection: string; actions: string[] }[],
}));
const api = vi.hoisted(() => ({
  list: vi.fn(),
  options: vi.fn(),
  bankAccounts: vi.fn(),
  cashBooks: vi.fn(),
  stats: vi.fn(),
}));

const overviewApi = vi.hoisted(() => ({
  overview: vi.fn(),
  partners: vi.fn(),
}));

// Factory không import module khác (tránh vòng import với authStore làm treo vitest)
vi.mock("@/modules/auth/domain/authStore", () => ({
  useAuthStore: (selector?: (s: object) => unknown) => {
    const state = {
      effectivePermissions: auth.permissions,
      accessToken: "token",
    };
    return selector ? selector(state) : state;
  },
}));
vi.mock("../../api/cashflowManagementApi", () => ({
  cashflowManagementApi: api,
}));
vi.mock("../../api/queries/useCashflowBranchOptionsQuery", () => ({
  useCashflowBranchOptionsQuery: () => ({ data: [] }),
}));

vi.mock("../../api/cashflowOverviewApi", () => ({
  cashflowOverviewApi: overviewApi,
}));
const questionApi = vi.hoisted(() => ({ ask: vi.fn() }));
vi.mock("../../api/cashflowQuestionApi", () => ({
  cashflowQuestionApi: questionApi,
}));
vi.mock("react-chartjs-2", () => ({
  Chart: () => null,
  Line: () => null,
  Bar: () => null,
  Doughnut: () => null,
}));

import {
  cashflowOverviewFixture,
  type CashflowAnswer,
} from "@/v2/core/cashflow-vouchers";
import { currentV2Month } from "@/v2/shared/utils/v2MonthFilter";
import { v2MonthRange } from "@/v2/shared/utils/v2Period";
import { CashflowManagementListPage } from "./CashflowManagementListPage";

const renderPage = () =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <CashflowManagementListPage />
    </QueryClientProvider>,
  );

const allow = (...collections: string[]) => {
  auth.permissions = collections.map((collection) => ({
    collection,
    actions: ["read"],
  }));
};

describe("CashflowManagementListPage", () => {
  beforeEach(() => {
    window.history.replaceState({}, "", "/cashflow-management");
    api.list.mockReset().mockResolvedValue({ items: [], total: 0 });
    overviewApi.overview.mockReset().mockResolvedValue(cashflowOverviewFixture);
    api.bankAccounts.mockResolvedValue([]);
    api.cashBooks.mockResolvedValue([]);
    api.stats.mockResolvedValue({
      total: 0,
      groups: {
        sourceCount: {},
        sourceCashIn: {},
        sourceCashOut: {},
        bankAccountCount: {},
        bankAccountCashIn: {},
        bankAccountCashOut: {},
        cashBookCount: {},
        cashBookCashIn: {},
        cashBookCashOut: {},
      },
      metrics: { totalCashIn: 0, totalCashOut: 0, netCashFlow: 0 },
    });
  });

  it("thiếu cả hai quyền thì hiện 403 và không gọi API", () => {
    allow("garage_debts");
    renderPage();
    expect(screen.getByTestId("v2-forbidden-state")).toBeInTheDocument();
    expect(api.list).not.toHaveBeenCalled();
  });

  it("chỉ có quyền sổ quỹ thì chỉ tải sổ quỹ", async () => {
    allow("cash_statements");
    window.history.replaceState({}, "", "/cashflow-management?tab=cash");
    renderPage();
    await waitFor(() => expect(api.list).toHaveBeenCalled());
    expect(api.list.mock.calls[0][1]).toEqual({
      sourceType: "CASH",
      cashBookId: null,
    });
    expect(
      screen.queryByText(/Sao kê ngân hàng|Bank statements/),
    ).not.toBeInTheDocument();
  });

  it("mở trang vào Tổng quan, chưa tải bảng; bấm mục đích mở bảng đã lọc", async () => {
    allow("bank_statements", "cash_statements");
    renderPage();
    const salary = await screen.findByRole("button", { name: /^Lương/ });
    expect(api.list).not.toHaveBeenCalled();
    await userEvent.click(salary);
    await waitFor(() => expect(api.list).toHaveBeenCalled());
    const [query, filter] = api.list.mock.calls[0];
    expect(query.columnFilters).toEqual({ cashflowPurpose: ["SALARY"] });
    expect(filter.sourceType).toBe("BANK");
    expect(new URLSearchParams(window.location.search).get("tab")).toBe("bank");
  });

  it("tài khoản trên URL được đưa vào bộ lọc tab ngân hàng", async () => {
    allow("bank_statements", "cash_statements");
    window.history.replaceState({}, "", "/cashflow-management?bankAccount=a1");
    renderPage();
    await waitFor(() => expect(api.list).toHaveBeenCalled());
    expect(api.list.mock.calls[0][1]).toEqual({
      sourceType: "BANK",
      bankAccountId: "a1",
    });
  });

  it("mở bảng thì lọc Kỳ tháng này; URL đã có bộ lọc thì giữ nguyên", async () => {
    allow("bank_statements");
    window.history.replaceState({}, "", "/cashflow-management?tab=bank");
    const { unmount } = renderPage();
    await waitFor(() => expect(api.list).toHaveBeenCalled());
    expect(api.list.mock.calls[0][0].dateRanges).toEqual({
      periodDate: v2MonthRange(currentV2Month()),
    });
    unmount();
    api.list.mockClear();
    window.history.replaceState(
      {},
      "",
      "/cashflow-management?tab=bank&bank.q=coc",
    );
    renderPage();
    await waitFor(() => expect(api.list).toHaveBeenCalled());
    expect(api.list.mock.calls[0][0].dateRanges).toEqual({});
  });

  it("bảng mở ở Tổng quan, bốn bộ lọc nằm ngay trên bảng", async () => {
    allow("bank_statements");
    window.history.replaceState({}, "", "/cashflow-management?tab=bank");
    renderPage();
    await waitFor(() => expect(api.list).toHaveBeenCalled());
    expect(
      screen.getByRole("combobox", { name: /Tài khoản ngân hàng/ }),
    ).toHaveTextContent("Tài khoản ngân hàng: Tất cả");
    expect(
      screen
        .getAllByTestId(/^pinned-filter-/)
        .map((el) => el.getAttribute("data-testid")),
    ).toEqual([
      "pinned-filter-periodDate",
      "pinned-filter-cashflowPurpose",
      "pinned-filter-netoffStatus",
    ]);
    const headers = screen
      .getAllByRole("columnheader")
      .map((el) => el.textContent)
      .join("|");
    expect(headers).toContain("Số dư");
    expect(headers).not.toContain("Chưa cấn");
  });

  it("đang ở trang 3 mà đổi tài khoản thì tải lại từ trang 1, giữ bộ lọc cột", async () => {
    allow("bank_statements");
    api.bankAccounts.mockResolvedValue([
      { id: "a1", bankCode: "TCB", accountNumber: "1903", accountName: "CTY" },
    ]);
    window.history.replaceState(
      {},
      "",
      "/cashflow-management?bank.page=3&bank.q=coc",
    );
    renderPage();
    await waitFor(() => expect(api.list).toHaveBeenCalled());
    expect(api.list.mock.calls[0][0].page).toBe(3);

    await userEvent.click(
      await screen.findByRole("combobox", {
        name: /Tài khoản ngân hàng|Bank account/,
      }),
    );
    await userEvent.click(await screen.findByText(/TCB 1903/));

    await waitFor(() => {
      const [query, filter] =
        api.list.mock.calls[api.list.mock.calls.length - 1];
      expect(filter.bankAccountId).toBe("a1");
      expect(query.page).toBe(1);
      expect(query.search).toBe("coc");
    });
  });

  it("hiển thị số lượng giao dịch trên tab và nút xem thống kê (i) từ stats", async () => {
    allow("bank_statements", "cash_statements");
    api.stats.mockResolvedValue({
      total: 18,
      groups: {
        sourceCount: { BANK: 18 },
        sourceCashIn: { BANK: 500_000_000 },
        sourceCashOut: { BANK: 200_000_000 },
        bankAccountCount: { "TCB 1903": 18 },
        bankAccountCashIn: { "TCB 1903": 500_000_000 },
        bankAccountCashOut: { "TCB 1903": 200_000_000 },
        cashBookCount: {},
        cashBookCashIn: {},
        cashBookCashOut: {},
      },
      metrics: {
        totalCashIn: 500_000_000,
        totalCashOut: 200_000_000,
        netCashFlow: 300_000_000,
      },
    });
    renderPage();
    expect(await screen.findByText(/18/)).toBeInTheDocument();
    const infoBtns = await screen.findAllByTestId("tab-bar-stats-info");
    expect(infoBtns.length).toBeGreaterThan(0);
    await userEvent.hover(infoBtns[0]);
    expect((await screen.findAllByText(/500/)).length).toBeGreaterThan(0);
  });

  it("hỏi trong chat rồi mở chi tiết dòng tiền đó", async () => {
    allow("bank_statements");
    const answer: CashflowAnswer = {
      type: "LINE",
      line: {
        id: "line-1",
        voucherCode: "BNK-MAU-1",
        referenceNumber: null,
        sourceType: "BANK",
        direction: "IN",
        transDate: "2026-12-15",
        amount: 500_000,
        partnerName: null,
        accountName: null,
        description: null,
        verdict: "NOT_LINKED",
        nettedAmount: 0,
        unnettedAmount: 500_000,
        invoices: [],
        garageVouchers: [],
      },
    };
    questionApi.ask.mockResolvedValue(answer);
    renderPage();
    await userEvent.click(
      await screen.findByRole("button", { name: "Hỏi về dòng tiền" }),
    );
    await userEvent.type(
      screen.getByPlaceholderText(/12\.500\.000 ngày/),
      "500.000{Enter}",
    );
    await userEvent.click(
      await screen.findByRole("button", { name: "Mở chi tiết" }),
    );
    expect(questionApi.ask).toHaveBeenCalledWith("500.000");
    expect(new URLSearchParams(window.location.search).get("open")).toBe(
      "line-1",
    );
  });
});
