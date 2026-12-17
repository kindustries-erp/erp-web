import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import "../../../cashflow-vouchers.locale";
import { CashflowStatusBadge } from "./CashflowStatusBadge";

describe("CashflowStatusBadge", () => {
  it("nhãn theo loại phiếu", () => {
    const { rerender } = render(
      <CashflowStatusBadge status="EXPECTED" voucherType="PAYMENT" />,
    );
    expect(screen.getByText("Dự chi")).toBeInTheDocument();
    rerender(<CashflowStatusBadge status="PAID" voucherType="RECEIPT" />);
    expect(screen.getByText("Đã thu")).toBeInTheDocument();
  });

  it("mã lạ hiện nguyên văn", () => {
    render(<CashflowStatusBadge status="WEIRD" voucherType="RECEIPT" />);
    expect(screen.getByText("WEIRD")).toBeInTheDocument();
  });
});
