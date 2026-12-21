import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { InvoiceMoneyCell } from "./InvoiceMoneyCell";

describe("InvoiceMoneyCell", () => {
  it("hóa đơn không tính vào tổng thì gạch ngang", () => {
    render(<InvoiceMoneyCell value={1000} counted={false} />);
    expect(screen.getByText(/1\.000/)).toHaveClass("line-through");
  });

  it("chỉ làm nổi số cần chú ý khi khác 0", () => {
    const { rerender } = render(<InvoiceMoneyCell value={1000} alert />);
    expect(screen.getByText(/1\.000/)).toHaveClass("text-warning");
    rerender(<InvoiceMoneyCell value={0} alert />);
    expect(screen.getByText(/^0/)).not.toHaveClass("text-warning");
  });
});
