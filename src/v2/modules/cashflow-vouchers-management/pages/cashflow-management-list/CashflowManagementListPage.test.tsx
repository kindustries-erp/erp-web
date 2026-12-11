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
    window.history.replaceState({}, "", "/cashflow-management-v2");
    api.list.mockReset().mockResolvedValue({ items: [], total: 0 });
    api.bankAccounts.mockResolvedValue([]);
    api.cashBooks.mockResolvedValue([]);
  });

  it("thiếu cả hai quyền thì hiện 403 và không gọi API", () => {
    allow("garage_debts");
    renderPage();
    expect(screen.getByTestId("v2-forbidden-state")).toBeInTheDocument();
    expect(api.list).not.toHaveBeenCalled();
  });

  it("chỉ có quyền sổ quỹ thì chỉ tải sổ quỹ", async () => {
    allow("cash_statements");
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

  it("tài khoản trên URL được đưa vào bộ lọc tab ngân hàng", async () => {
    allow("bank_statements", "cash_statements");
    window.history.replaceState(
      {},
      "",
      "/cashflow-management-v2?bankAccount=a1",
    );
    renderPage();
    await waitFor(() => expect(api.list).toHaveBeenCalled());
    expect(api.list.mock.calls[0][1]).toEqual({
      sourceType: "BANK",
      bankAccountId: "a1",
    });
  });

  it("đang ở trang 3 mà đổi tài khoản thì tải lại từ trang 1, giữ bộ lọc cột", async () => {
    allow("bank_statements");
    api.bankAccounts.mockResolvedValue([
      { id: "a1", bankCode: "TCB", accountNumber: "1903", accountName: "CTY" },
    ]);
    window.history.replaceState(
      {},
      "",
      "/cashflow-management-v2?bank.page=3&bank.q=coc",
    );
    renderPage();
    await waitFor(() => expect(api.list).toHaveBeenCalled());
    expect(api.list.mock.calls[0][0].page).toBe(3);

    await userEvent.click(
      screen.getByRole("button", { name: /Bộ lọc|Filter/ }),
    );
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
});
