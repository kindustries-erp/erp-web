import { describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import "../../../cashflow-vouchers.locale";
import { CashflowKpiGrid } from "./CashflowKpiGrid";

const summary = {
  receiptPaid: 3_000_000,
  paymentPaid: 5_000_000,
  netPaid: -2_000_000,
  receiptExpected: 1_000_000,
  paymentExpected: 0,
  voucherCount: 7,
};

describe("CashflowKpiGrid", () => {
  it("hiện năm thẻ, ròng âm tô màu giảm, chú thích số phiếu", () => {
    render(<CashflowKpiGrid summary={summary} />);
    expect(screen.getAllByTestId(/^cashflow-kpi-/)).toHaveLength(6);
    const net = within(screen.getByTestId("cashflow-kpi-netPaid"));
    expect(net.getByText(/2\.000\.000/).className).toContain("text-down-fg");
    expect(screen.getByText(/7 phiếu/)).toBeInTheDocument();
  });

  it("chưa có số thì không hiện chú thích", () => {
    render(<CashflowKpiGrid />);
    expect(screen.queryByText(/phiếu trong kỳ/)).not.toBeInTheDocument();
  });
});
