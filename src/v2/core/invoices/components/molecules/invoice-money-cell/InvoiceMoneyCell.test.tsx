import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { InvoiceMoneyCell } from "./InvoiceMoneyCell";

describe("InvoiceMoneyCell", () => {
  it("hóa đơn không tính vào tổng thì gạch ngang", () => {
    render(<InvoiceMoneyCell value={1000} counted={false} />);
    expect(screen.getByText(/1\.000/)).toHaveClass("line-through");
  });

  it("hóa đơn bị điều chỉnh hiện giá trị còn lại, kể cả bằng 0", () => {
    render(<InvoiceMoneyCell value={1000} remainingAfter={0} />);
    expect(screen.getByText(/^1\.000/)).not.toHaveClass("line-through");
    expect(screen.getByText(/^Còn 0/)).toBeInTheDocument();
  });
});
