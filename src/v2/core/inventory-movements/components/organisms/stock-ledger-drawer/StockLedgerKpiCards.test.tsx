import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { StockLedgerKpiCards } from "./StockLedgerKpiCards";
import type { StockLedgerTotals } from "./stockLedgerCalculator";

const totals = {
  totalInQty: 1200,
  totalOutQty: 5,
  totalTransferQty: -3,
  finalBalanceQty: 1192,
} as StockLedgerTotals;

describe("StockLedgerKpiCards", () => {
  it("hiện tổng nhập, tổng xuất, tồn cuối; không gộp hàng điều chuyển", () => {
    render(<StockLedgerKpiCards totals={totals} />);
    expect(screen.getByTestId("stock-ledger-kpi-in").textContent).toContain(
      "1.200",
    );
    expect(screen.getByTestId("stock-ledger-kpi-out").textContent).toMatch(
      /5$/,
    );
    expect(
      screen.getByTestId("stock-ledger-kpi-balance").textContent,
    ).toContain("1.192");
  });

  it("đang tải thì chưa hiện số", () => {
    render(<StockLedgerKpiCards totals={totals} isLoading />);
    expect(screen.queryByText("1.200")).toBeNull();
  });
});
