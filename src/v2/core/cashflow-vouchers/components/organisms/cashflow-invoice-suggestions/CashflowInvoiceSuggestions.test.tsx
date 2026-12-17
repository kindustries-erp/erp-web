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

const searchProps = { search: "", onSearchChange: vi.fn() };

describe("CashflowInvoiceSuggestions", () => {
  it("ô tìm nêu rõ các trường tìm được và báo từ khóa ra ngoài", async () => {
    const onSearchChange = vi.fn();
    render(
      <CashflowInvoiceSuggestions
        suggestions={[]}
        onLink={vi.fn()}
        search=""
        onSearchChange={onSearchChange}
      />,
    );
    const box = screen.getByRole("textbox");
    expect(box).toHaveAttribute(
      "placeholder",
      expect.stringMatching(/MST|tax code/),
    );
    await userEvent.type(box, "2167{Enter}");
    expect(onSearchChange).toHaveBeenCalledWith("2167");
  });

  it("tìm không ra thì báo khác với gợi ý trống", () => {
    render(
      <CashflowInvoiceSuggestions
        suggestions={[]}
        onLink={vi.fn()}
        search="abc"
        onSearchChange={vi.fn()}
      />,
    );
    expect(
      screen.getByText(/Không tìm thấy hóa đơn|No invoice found/),
    ).toBeInTheDocument();
  });

  it("hiện lý do và gắn đúng hóa đơn", async () => {
    const onLink = vi.fn();
    render(
      <CashflowInvoiceSuggestions
        {...searchProps}
        suggestions={[item]}
        onLink={onLink}
      />,
    );
    expect(screen.getByText(/Khớp số tiền|Same amount/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /12/ }));
    expect(onLink).toHaveBeenCalledWith("i1");
  });

  it("không có gợi ý thì báo trống", () => {
    render(
      <CashflowInvoiceSuggestions
        {...searchProps}
        suggestions={[]}
        onLink={vi.fn()}
      />,
    );
    expect(
      screen.getByText(/Không có hóa đơn phù hợp|No matching invoice/),
    ).toBeInTheDocument();
  });
});
