import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import "../../../operating-expenses.locale";
import { OpexRecurrenceScope } from "../../../domain/types/operatingExpense.types";
import { OpexRecurringConfirmModal } from "./OpexRecurringConfirmModal";

describe("OpexRecurringConfirmModal", () => {
  it("mặc định chỉ kỳ này; chọn kỳ sau rồi áp dụng", () => {
    const onConfirm = vi.fn();
    render(
      <OpexRecurringConfirmModal
        open
        futureCount={5}
        onConfirm={onConfirm}
        onCancel={vi.fn()}
      />,
    );
    expect(screen.getByText(/thêm 5 kỳ/)).toBeInTheDocument();
    fireEvent.click(screen.getByTestId("opex-recurring-confirm"));
    expect(onConfirm).toHaveBeenLastCalledWith(OpexRecurrenceScope.THIS);
    fireEvent.click(screen.getByText("Kỳ này và các kỳ sau"));
    fireEvent.click(screen.getByTestId("opex-recurring-confirm"));
    expect(onConfirm).toHaveBeenLastCalledWith(
      OpexRecurrenceScope.THIS_AND_FUTURE,
    );
  });

  it("bấm Hủy gọi onCancel", () => {
    const onCancel = vi.fn();
    render(
      <OpexRecurringConfirmModal
        open
        futureCount={0}
        onConfirm={vi.fn()}
        onCancel={onCancel}
      />,
    );
    fireEvent.click(screen.getByText("Hủy"));
    expect(onCancel).toHaveBeenCalled();
  });
});
