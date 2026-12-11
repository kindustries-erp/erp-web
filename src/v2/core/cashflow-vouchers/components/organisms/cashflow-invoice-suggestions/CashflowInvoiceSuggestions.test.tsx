import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { CashflowInvoiceSuggestions } from "./CashflowInvoiceSuggestions";

const item = {
  invoiceId: "i1",
  code: "HD-1",
  invoiceNo: "12",
  issueDate: "2026-11-01",
  amount: 100000,
  score: 80,
  reasons: ["AMOUNT_EXACT"],
};

describe("CashflowInvoiceSuggestions", () => {
  it("hiện lý do và gắn đúng hóa đơn", async () => {
    const onLink = vi.fn();
    render(<CashflowInvoiceSuggestions suggestions={[item]} onLink={onLink} />);
    expect(screen.getByText(/Khớp số tiền|Same amount/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /12/ }));
    expect(onLink).toHaveBeenCalledWith("i1");
  });

  it("không có gợi ý thì báo trống", () => {
    render(<CashflowInvoiceSuggestions suggestions={[]} onLink={vi.fn()} />);
    expect(
      screen.getByText(/Không có hóa đơn phù hợp|No matching invoice/),
    ).toBeInTheDocument();
  });
});
