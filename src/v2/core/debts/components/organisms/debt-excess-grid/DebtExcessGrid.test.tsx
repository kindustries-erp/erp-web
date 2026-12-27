import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import "../../../debts.locale";
import { debtSummaryFixture } from "../../../test/debts.fixtures";
import { DebtExcessGrid } from "./DebtExcessGrid";

describe("DebtExcessGrid", () => {
  it("ba thẻ có số tiền, số phiếu; bấm gọi onSelect", () => {
    const onSelect = vi.fn();
    render(<DebtExcessGrid summary={debtSummaryFixture} onSelect={onSelect} />);
    expect(screen.getAllByRole("button")).toHaveLength(3);
    const card = screen.getByTestId("debt-excess-supplier-excess");
    expect(card).toHaveTextContent("Chi vượt phần NCC");
    expect(card).toHaveTextContent("7.000.000 đ");
    expect(card).toHaveTextContent("3 phiếu");
    fireEvent.click(card);
    expect(onSelect).toHaveBeenCalledWith("supplier-excess");
  });

  it("không có phiếu thì hiện 0 và không bấm được", () => {
    const onSelect = vi.fn();
    render(<DebtExcessGrid summary={debtSummaryFixture} onSelect={onSelect} />);
    const card = screen.getByTestId("debt-excess-over-paid");
    expect(card).toHaveTextContent("0 đ");
    expect(card).toBeDisabled();
    fireEvent.click(card);
    expect(onSelect).not.toHaveBeenCalled();
  });

  it("đang tải thì chưa hiện số", () => {
    render(<DebtExcessGrid loading onSelect={vi.fn()} />);
    const card = screen.getByTestId("debt-excess-over-collected");
    expect(card).toHaveAttribute("aria-busy", "true");
    expect(card).not.toHaveTextContent("phiếu");
  });
});
