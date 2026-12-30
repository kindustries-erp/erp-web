import { render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, it, vi } from "vitest";

const api = vi.hoisted(() => ({ b03: vi.fn() }));
vi.mock("@/v2/core/financial-statements/api/financialStatementsApi", () => ({
  financialStatementsApi: api,
}));

const auth = vi.hoisted(() => ({
  effectivePermissions: [] as { collection: string; actions: string[] }[],
}));
vi.mock("@/modules/auth/domain/authStore", () => ({
  useAuthStore: (select: (s: unknown) => unknown) => select(auth),
}));

import "../../../financialStatements.locale";
import { CashflowStatementPanel } from "./CashflowStatementPanel";

const renderPanel = (...collections: string[]) => {
  auth.effectivePermissions = collections.map((collection) => ({
    collection,
    actions: ["read"],
  }));
  api.b03.mockResolvedValue({
    form: "B03-DNN",
    regime: "TT133",
    year: 2026,
    branchId: null,
    rows: [
      {
        code: "01",
        kind: "line",
        label: "x",
        months: Array.from({ length: 12 }, () => 10),
        total: 120,
      },
    ],
  });
  render(
    <QueryClientProvider client={new QueryClient()}>
      <CashflowStatementPanel
        filter={{
          year: 2026,
          month: 0,
          book: "FINANCIAL",
          includePending: false,
        }}
        onFilterChange={vi.fn()}
      />
    </QueryClientProvider>,
  );
};

describe("CashflowStatementPanel", () => {
  it("dùng năm và chế độ của trang, không có ô Sổ và công tắc chờ duyệt", async () => {
    renderPanel("bank_statements", "cash_statements");
    expect(await screen.findByTestId("b03-row-01")).toBeTruthy();
    expect(api.b03).toHaveBeenCalledWith(2026, undefined);
    expect(screen.getByText("B03-DNN")).toBeTruthy();
    expect(screen.queryByText(/Thu dương, chi âm/)).toBeNull();
    expect(screen.getByTestId("statement-notes")).toBeTruthy();
    expect(screen.getByLabelText("Năm")).toBeTruthy();
    expect(screen.getByLabelText("Chế độ")).toBeTruthy();
    expect(screen.queryByLabelText("Sổ")).toBeNull();
    expect(screen.queryByRole("switch")).toBeNull();
    expect(screen.queryByRole("note")).toBeNull();
  });

  it.each([
    ["bank_statements", /chỉ gồm sao kê ngân hàng/],
    ["cash_statements", /chỉ gồm sổ quỹ tiền mặt/],
  ])("chỉ có %s: báo rõ báo cáo chưa đủ", (collection, text) => {
    renderPanel(collection);
    expect(screen.getByRole("note")).toHaveTextContent(text);
  });
});
