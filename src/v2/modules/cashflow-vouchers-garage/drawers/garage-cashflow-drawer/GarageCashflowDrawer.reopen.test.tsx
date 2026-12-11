import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const accounts = vi.hoisted(() => ({ fetch: vi.fn() }));
vi.mock("../../api/garageCashflowAccountsApi", () => ({
  GARAGE_COMPANY_ACCOUNTS_URL: "",
  fetchGarageCompanyAccounts: accounts.fetch,
}));
vi.mock("../../api/garageCashflowCaseLookupApi", () => ({
  garageCashflowCaseLookupApi: { search: vi.fn().mockResolvedValue([]) },
}));

import { GarageCashflowDrawer } from "./GarageCashflowDrawer";
import {
  GarageCashflowDrawerMode,
  type GarageCashflowDrawerState,
} from "./GarageCashflowDrawer.type";

const amountInput = () =>
  screen.getByPlaceholderText("Nhập số tiền") as HTMLInputElement;

describe("GarageCashflowDrawer: mở lại Tạo mới", () => {
  beforeEach(() => accounts.fetch.mockResolvedValue([]));

  it("đóng rồi mở lại thì các field đã nhập được xóa sạch", async () => {
    const client = new QueryClient();
    const ui = (state: GarageCashflowDrawerState | null) => (
      <QueryClientProvider client={client}>
        <GarageCashflowDrawer
          state={state}
          onClose={vi.fn()}
          onModeChange={vi.fn()}
          canUpdate
        />
      </QueryClientProvider>
    );
    const create = { mode: GarageCashflowDrawerMode.CREATE };
    const { rerender } = render(ui(create));
    fireEvent.change(amountInput(), { target: { value: "120000" } });
    await waitFor(() => expect(amountInput().value).not.toBe(""));

    rerender(ui(null));
    rerender(ui({ ...create }));

    await waitFor(() => expect(amountInput().value).toBe(""));
  });
});
