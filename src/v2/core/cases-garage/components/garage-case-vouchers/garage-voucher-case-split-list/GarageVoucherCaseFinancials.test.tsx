import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import "../garageCaseVouchers.locale";
import { formatGarageMoney } from "../../../cases/garageCaseMoney.format";
import { GarageVoucherCaseFinancials } from "./GarageVoucherCaseFinancials";

const item = {
  key: "k1",
  caseId: "c1",
  amount: 500,
  revenue: 5000,
  cost: 3500,
  payableAmount: 3200,
  remainingPayable: 1200,
  customerReceivable: 1000,
  insurerReceivable: 4000,
  balance: 2000,
};

describe("GarageVoucherCaseFinancials", () => {
  it("hiện đủ doanh thu, chi phí, phải thu BH/KH, phải trả và còn phải thu/trả", () => {
    render(<GarageVoucherCaseFinancials item={item} voucherType="RECEIPT" />);
    const block = screen.getByTestId("garage-voucher-case-financials");
    expect(screen.getByText("Phải thu BH")).toBeInTheDocument();
    expect(screen.getByText("Còn phải trả")).toBeInTheDocument();
    expect(block.textContent).toContain(formatGarageMoney(4000));
    expect(block.textContent).toContain(formatGarageMoney(1200));
  });

  it("bảng 2 hàng: Thu 5 ô (có đã thu), Chi 4 ô (có đã trả)", () => {
    const { container } = render(
      <GarageVoucherCaseFinancials item={item} voucherType="RECEIPT" />,
    );
    const cells = (row: string) =>
      [...container.querySelectorAll(`[data-row="${row}"] [role="cell"]`)].map(
        (c) => c.textContent,
      );
    expect(cells("RECEIPT")).toHaveLength(5);
    expect(cells("PAYMENT")).toHaveLength(4);
    const val = (key: string) =>
      container.querySelector(`[data-financial="${key}"]`)?.textContent;
    expect(val("collected")).toBe(formatGarageMoney(3000));
    expect(val("paid")).toBe(formatGarageMoney(2000));
  });

  it("giá trị chưa có hiện dấu gạch", () => {
    render(
      <GarageVoucherCaseFinancials
        item={{ ...item, cost: null, remainingPayable: null }}
        voucherType="PAYMENT"
      />,
    );
    expect(screen.getAllByText("—").length).toBeGreaterThan(0);
  });

  it("phiếu chi và phiếu thu cùng hiện đủ hai hàng, chỉ hàng kia bị mờ", () => {
    const { container, rerender } = render(
      <GarageVoucherCaseFinancials item={item} voucherType="RECEIPT" />,
    );
    const dim = (row: string) =>
      container
        .querySelector(`[data-row="${row}"]`)
        ?.className.includes("opacity-60");
    expect([dim("RECEIPT"), dim("PAYMENT")]).toEqual([false, true]);
    rerender(<GarageVoucherCaseFinancials item={item} voucherType="PAYMENT" />);
    expect([dim("RECEIPT"), dim("PAYMENT")]).toEqual([true, false]);
  });
});
