import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import "../../../operating-expenses.locale";
import { OpexRecurrenceFields } from "./OpexRecurrenceFields";

describe("OpexRecurrenceFields", () => {
  it("bật lặp thì báo recurring=true; chưa bật thì ẩn chọn hạn", () => {
    const onChange = vi.fn();
    render(
      <OpexRecurrenceFields
        value={{ recurring: false, until: null }}
        onChange={onChange}
      />,
    );
    expect(screen.queryByTestId("opex-recurrence-until")).toBeNull();
    fireEvent.click(screen.getByTestId("opex-recurring-switch"));
    expect(onChange).toHaveBeenCalledWith({ recurring: true, until: null });
  });

  it("đang lặp thì hiện chọn hạn và gợi ý 12 tháng", () => {
    render(
      <OpexRecurrenceFields
        value={{ recurring: true, until: { year: 2027, month: 3 } }}
        onChange={vi.fn()}
      />,
    );
    expect(screen.getByTestId("opex-recurrence-until")).toBeInTheDocument();
    expect(screen.getByText(/lặp 12 tháng/)).toBeInTheDocument();
  });

  it("chế độ xem ghi rõ hạn", () => {
    render(
      <OpexRecurrenceFields
        viewing
        value={{ recurring: true, until: { year: 2027, month: 3 } }}
        onChange={vi.fn()}
      />,
    );
    expect(screen.getByText("Hằng tháng → 03/2027")).toBeInTheDocument();
  });
});
