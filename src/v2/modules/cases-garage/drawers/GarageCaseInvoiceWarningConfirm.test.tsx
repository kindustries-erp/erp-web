import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { GarageCaseInvoiceWarningConfirm } from "./GarageCaseInvoiceWarningConfirm";

describe("GarageCaseInvoiceWarningConfirm", () => {
  it("báo phiếu đã có hóa đơn; Vẫn lưu và Xem lại gọi đúng hàm", () => {
    const onConfirm = vi.fn();
    const onCancel = vi.fn();
    render(
      <GarageCaseInvoiceWarningConfirm
        open
        onConfirm={onConfirm}
        onCancel={onCancel}
      />,
    );
    expect(screen.getByText("Phiếu đã có hóa đơn")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Xem lại" }));
    expect(onCancel).toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Vẫn lưu" }));
    expect(onConfirm).toHaveBeenCalled();
  });
});
