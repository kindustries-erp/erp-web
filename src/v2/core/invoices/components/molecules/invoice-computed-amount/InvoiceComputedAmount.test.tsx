import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { InvoiceComputedAmount } from "./InvoiceComputedAmount";

describe("InvoiceComputedAmount", () => {
  it("số từ hóa đơn gốc không có cảnh báo", () => {
    render(<InvoiceComputedAmount value="10.167" field="vatAmount" />);
    expect(screen.getByText("10.167")).toBeInTheDocument();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it.each(["vatAmount", "totalAmount", "unitPrice"] as const)(
    "số tự tính %s có icon cảnh báo",
    (field) => {
      render(<InvoiceComputedAmount value="1" field={field} computed />);
      expect(screen.getByTestId(`invoice-computed-${field}`)).toHaveAttribute(
        "aria-label",
        "Số tự tính",
      );
    },
  );
});
