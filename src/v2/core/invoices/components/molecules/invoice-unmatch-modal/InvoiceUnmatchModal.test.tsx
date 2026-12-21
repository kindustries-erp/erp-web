import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { InvoiceUnmatchModal } from "./InvoiceUnmatchModal";

describe("InvoiceUnmatchModal", () => {
  it("bắt buộc lý do, gửi lý do đã cắt khoảng trắng", () => {
    const onConfirm = vi.fn();
    render(
      <InvoiceUnmatchModal
        invoiceNo="1840"
        onCancel={vi.fn()}
        onConfirm={onConfirm}
      />,
    );
    const submit = screen.getByRole("button", { name: "Bỏ ghép" });
    fireEvent.click(submit);
    expect(onConfirm).not.toHaveBeenCalled();
    expect(screen.getByText("Vui lòng nhập lý do")).toBeInTheDocument();
    fireEvent.change(screen.getByRole("textbox"), {
      target: { value: "  ghép nhầm " },
    });
    fireEvent.click(submit);
    expect(onConfirm).toHaveBeenCalledWith("ghép nhầm");
  });
});
