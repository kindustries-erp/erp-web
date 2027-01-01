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
const range = {
  from: "2026-12-01",
  to: "2026-12-30",
  compareFrom: "2026-11-01",
  compareTo: "2026-11-30",
};
const card = (key: string) => screen.getByTestId(`cashflow-kpi-${key}`);

describe("CashflowKpiGrid", () => {
  it("đủ năm số; ròng âm tô màu giảm và cùng cỡ chữ thẻ khác", () => {
    render(<CashflowKpiGrid summary={summary} />);
    expect(card("receiptExpected")).toHaveTextContent("1.000.000 đ");
    expect(card("paymentExpected")).toHaveTextContent("0 đ");
    expect(within(card("netPaid")).getByText(/2\.000\.000/)).toHaveClass(
      "text-2xl",
      "text-down-fg",
    );
    expect(card("receiptPaid")).not.toHaveTextContent("so với");
  });

  it("so với kỳ trước; tiền ra tăng không tô màu; kỳ trước bằng 0 thì ghi rõ", () => {
    render(
      <CashflowKpiGrid
        summary={summary}
        previous={{
          ...summary,
          receiptPaid: 2_000_000,
          paymentPaid: 4_000_000,
          netPaid: 0,
        }}
        range={range}
      />,
    );
    expect(card("receiptPaid")).toHaveTextContent("▲ +50% so với 01/11–30/11");
    expect(within(card("paymentPaid")).getByText(/\+25%/)).toHaveClass(
      "text-muted-foreground",
    );
    expect(card("netPaid")).toHaveTextContent("Kỳ trước chưa có số để so");
  });

  it("chưa có số thì hiện gạch", () => {
    render(<CashflowKpiGrid />);
    expect(card("receiptPaid")).toHaveTextContent("—");
  });
});
