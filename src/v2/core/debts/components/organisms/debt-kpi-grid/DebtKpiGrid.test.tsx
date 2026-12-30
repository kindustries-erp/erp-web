import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import "../../../debts.locale";
import { debtSummaryFixture } from "../../../test/debts.fixtures";
import { DebtKpiGrid } from "./DebtKpiGrid";

describe("DebtKpiGrid", () => {
  it("hiện còn phải thu, còn phải trả, chênh lệch và dòng phụ", () => {
    render(<DebtKpiGrid summary={debtSummaryFixture} />);
    const grid = screen.getByTestId("debt-kpi-grid");
    expect(grid).toHaveTextContent("Còn phải thu");
    expect(grid).toHaveTextContent("40.000.000 đ");
    expect(grid).toHaveTextContent("50.000.000 đ");
    expect(grid).toHaveTextContent(
      "Phát sinh 100.000.000 đ · Tỷ lệ đã thu 60%",
    );
    expect(grid).toHaveTextContent("Tỷ lệ đã trả 37,5%");
    expect(screen.getByText("-10.000.000 đ")).toHaveClass(
      "text-down-fg",
      "text-2xl",
    );
    expect(screen.getAllByRole("progressbar")).toHaveLength(2);
    expect(grid).toHaveTextContent("Còn phải trả nhiều hơn còn phải thu");
  });

  it("chưa có số liệu thì ở trạng thái chờ", () => {
    render(<DebtKpiGrid />);
    const busy = screen
      .getByTestId("debt-kpi-grid")
      .querySelectorAll('[aria-busy="true"]');
    expect(busy).toHaveLength(3);
  });
});
