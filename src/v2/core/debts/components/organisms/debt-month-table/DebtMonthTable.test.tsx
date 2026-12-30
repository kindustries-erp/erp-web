import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import "../../../debts.locale";
import { debtMonthsFixture } from "../../../test/debts.fixtures";
import { DebtMonthTable } from "./DebtMonthTable";

describe("DebtMonthTable", () => {
  it("tháng mới nhất ở trên, dòng tổng cộng đủ hai chiều", () => {
    render(<DebtMonthTable months={debtMonthsFixture} onSelect={vi.fn()} />);
    const rows = within(screen.getByTestId("debt-month-table"))
      .getAllByRole("row")
      .map((row) => row.textContent);
    expect(rows[1]).toBe(
      "12/2026330.000.000 đ20.000.000 đ5.000.000 đ30.000.000 đ11.000.000 đ6.000.000 đ3.000.000 đ",
    );
    expect(rows[2]).toContain("11/2026");
    expect(rows[3]).toBe(
      "Tổng9100.000.000 đ32.000.000 đ8.000.000 đ80.000.000 đ29.000.000 đ14.000.000 đ7.000.000 đ",
    );
  });

  it("bấm tháng ở bảng và ở thẻ mobile đều mở đúng tháng", () => {
    const onSelect = vi.fn();
    render(<DebtMonthTable months={debtMonthsFixture} onSelect={onSelect} />);
    fireEvent.click(screen.getByRole("button", { name: "11/2026" }));
    const cards = within(screen.getByTestId("debt-month-cards"));
    fireEvent.click(cards.getByText("Tháng 12/2026"));
    expect(onSelect.mock.calls).toEqual([["2026-11"], ["2026-12"]]);
    expect(cards.getByText("Tổng")).toBeInTheDocument();
  });

  it("có tiền chưa rõ loại thì ô phụ tùng có chú thích, bằng 0 thì không", () => {
    render(<DebtMonthTable months={debtMonthsFixture} onSelect={vi.fn()} />);
    const rows = within(screen.getByTestId("debt-month-table")).getAllByRole(
      "row",
    );
    const hint = (row: HTMLElement) =>
      within(row).queryByRole("button", { name: "Phần chưa rõ loại" });
    expect(hint(rows[1])).toBeNull();
    expect(hint(rows[2])).toBeInTheDocument();
    expect(hint(rows[3])).toBeInTheDocument();
    expect(
      within(screen.getByTestId("debt-month-cards")).getAllByText(
        "Gồm 2.000.000 đ chưa rõ là phụ tùng hay gia công ngoài",
      ),
    ).toHaveLength(2);
  });

  it("tháng không có phiếu phải thu thì không bấm được", () => {
    const [first] = debtMonthsFixture;
    render(
      <DebtMonthTable
        months={[
          { ...first, receivable: { ...first.receivable, caseCount: 0 } },
        ]}
        onSelect={vi.fn()}
      />,
    );
    expect(screen.getByRole("button", { name: "11/2026" })).toBeDisabled();
  });
});
