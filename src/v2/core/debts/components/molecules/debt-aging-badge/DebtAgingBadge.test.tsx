import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { DebtAgingBadge } from "./DebtAgingBadge";

describe("DebtAgingBadge", () => {
  it.each([
    [5, "emerald"],
    [45, "orange"],
    [75, "amber"],
    [200, "rose"],
  ])("%s ngày -> sắc thái %s", (days, tone) => {
    render(<DebtAgingBadge days={days} />);
    const el = screen.getByTestId("debt-aging-badge");
    expect(el).toHaveAttribute("data-tone", tone);
    expect(el).toHaveTextContent(String(days));
  });

  it("thiếu số ngày thì hiện gạch ngang", () => {
    render(<DebtAgingBadge days={null} />);
    expect(screen.queryByTestId("debt-aging-badge")).toBeNull();
    expect(screen.getByText("—")).toBeInTheDocument();
  });
});
