import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import "../../../operating-expenses.locale";
import { OpexPeriodSelect } from "./OpexPeriodSelect";

describe("OpexPeriodSelect", () => {
  it("hiện tháng và năm đang chọn", () => {
    render(
      <OpexPeriodSelect
        value={{ year: 2026, month: 3 }}
        yearRange={[2025, 2027]}
        onChange={vi.fn()}
      />,
    );
    const root = screen.getByTestId("opex-period-select");
    expect(root).toHaveTextContent("03");
    expect(root).toHaveTextContent("2026");
  });
});
