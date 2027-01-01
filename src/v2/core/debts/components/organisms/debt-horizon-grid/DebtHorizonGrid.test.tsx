import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import "../../../debts.locale";
import type { DebtAnalytics } from "../../../domain/types/debtAnalytics.types";
import { DebtHorizonGrid } from "./DebtHorizonGrid";

const pair = (receivable: number, payable: number) => ({
  receivable,
  payable,
  net: receivable - payable,
});
const horizons: DebtAnalytics["timeHorizons"] = {
  nextWeekDue: pair(1_000_000, 0),
  nextMonthDue: pair(2_000_000, 500_000),
  overdue31To60: pair(3_000_000, 0),
  overdue61To90: pair(0, 0),
  criticalOverdue90Plus: pair(4_000_000, 1_000_000),
};

describe("DebtHorizonGrid", () => {
  it("năm thẻ, mỗi thẻ có phải thu và phải trả", () => {
    render(<DebtHorizonGrid timeHorizons={horizons} onSelect={vi.fn()} />);
    expect(screen.getAllByRole("button")).toHaveLength(5);
    const card = screen.getByTestId("debt-horizon-criticalOverdue90Plus");
    expect(card).toHaveTextContent("Trên 90 ngày");
    expect(card).toHaveAttribute("title", "Quá hạn trên 90 ngày");
    expect(card).toHaveTextContent("Cảnh báo");
    expect(card).toHaveTextContent("Phải thu4 tr");
    expect(card).toHaveTextContent("Phải trả1 tr");
  });

  it("bấm thẻ gọi onSelect với mốc", () => {
    const onSelect = vi.fn();
    render(<DebtHorizonGrid timeHorizons={horizons} onSelect={onSelect} />);
    fireEvent.click(screen.getByTestId("debt-horizon-overdue31To60"));
    expect(onSelect).toHaveBeenCalledWith("overdue31To60");
  });

  it("đang tải thì không hiện số", () => {
    render(<DebtHorizonGrid loading onSelect={vi.fn()} />);
    expect(
      screen.getByTestId("debt-horizon-nextWeekDue"),
    ).not.toHaveTextContent("Phải thu");
  });
});
