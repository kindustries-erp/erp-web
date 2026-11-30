import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import "../garageCaseFinancials.locale";
import {
  financialSummary,
  linkedInvoice,
  settlement,
} from "../mocks/garageCaseFinancials.fixture";
import { GarageCaseFinancialsView } from "./GarageCaseFinancialsView";

const data = () => ({
  summary: financialSummary(),
  settlements: [
    settlement({ payerType: "BH" }),
    settlement({ id: "st-2", settlementType: "PAYMENT", amount: 2_000_000 }),
  ],
  invoices: [linkedInvoice({ isInvoiceDeleted: true })],
});

describe("GarageCaseFinancialsView", () => {
  it("hiện số của API cho hai phía, nhãn người trả và hóa đơn đã xóa; không có ô nhập", () => {
    render(<GarageCaseFinancialsView {...data()} onOpenDocument={vi.fn()} />);
    const receivables = screen.getByTestId("garage-case-receivables");
    expect(receivables).toHaveTextContent("10.000.000");
    expect(receivables).toHaveTextContent("7.000.000");
    expect(receivables).toHaveTextContent(/BH trả|Insurer paid/);
    expect(receivables).toHaveTextContent(/đã xóa|deleted/);
    expect(receivables).toHaveTextContent(/không cộng|not added/);
    const payables = screen.getByTestId("garage-case-payables");
    expect(payables).toHaveTextContent("5.000.000");
    expect(payables).toHaveTextContent("40%");
    expect(screen.queryByRole("textbox")).toBeNull();
    expect(screen.queryByRole("combobox")).toBeNull();
  });

  it("phiếu chưa hoàn thành: còn thu và chi phí để trống, có lời giải thích", () => {
    const summary = financialSummary({
      status: "IN_PROGRESS",
      receivable: {
        ...financialSummary().receivable,
        payers: [],
        outstanding: null,
      },
      payable: { cost: null, paidOut: 0, remaining: null, overPaid: null },
    });
    render(
      <GarageCaseFinancialsView
        summary={summary}
        settlements={[]}
        invoices={[]}
        onOpenDocument={vi.fn()}
      />,
    );
    const payables = screen.getByTestId("garage-case-payables");
    expect(payables).toHaveTextContent("—");
    expect(payables).toHaveTextContent(/hoàn thành|completed/);
    expect(payables).not.toHaveTextContent(/Chi vượt|Over-paid/);
    expect(screen.getByTestId("garage-case-receivables")).not.toHaveTextContent(
      /Khách hàng|Customer/,
    );
  });

  it("chỉ cảnh báo người trả khi API bật checkPayer", () => {
    const summary = financialSummary();
    summary.receivable.checkPayer = true;
    render(
      <GarageCaseFinancialsView
        {...data()}
        summary={summary}
        onOpenDocument={vi.fn()}
      />,
    );
    expect(
      screen.getByText(/kiểm tra người trả|Check the payer/i),
    ).toBeTruthy();
  });

  it("bấm xem trả đúng chứng từ", () => {
    const onOpen = vi.fn();
    render(<GarageCaseFinancialsView {...data()} onOpenDocument={onOpen} />);
    const buttons = within(
      screen.getByTestId("garage-case-payables"),
    ).getAllByRole("button", { name: /Xem tóm tắt|View summary/ });
    fireEvent.click(buttons[0]);
    expect(onOpen).toHaveBeenCalledWith({
      kind: "settlement",
      record: expect.objectContaining({ id: "st-2" }),
    });
  });

  it("đang tải hoặc lỗi thì không hiện số", () => {
    const { rerender } = render(
      <GarageCaseFinancialsView loading onOpenDocument={vi.fn()} />,
    );
    expect(screen.queryByTestId("garage-case-financials")).toBeNull();
    rerender(<GarageCaseFinancialsView failed onOpenDocument={vi.fn()} />);
    expect(screen.getByRole("alert")).toHaveTextContent(
      /Không tải được|Could not load/,
    );
  });
});
