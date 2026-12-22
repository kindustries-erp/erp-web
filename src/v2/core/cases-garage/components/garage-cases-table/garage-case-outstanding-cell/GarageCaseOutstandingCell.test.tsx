import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { formatGarageMoney } from "../../../cases";
import { caseItem } from "../mocks/garageCaseColumns.fixture";
import { GarageCaseOutstandingCell } from "./GarageCaseOutstandingCell";

// So không phân biệt khoảng trắng (định dạng tiền dùng khoảng trắng không ngắt).
const flat = (t: string | null) => (t ?? "").replace(/\s/g, "");
const money = (v: number) => flat(formatGarageMoney(v));

describe("GarageCaseOutstandingCell", () => {
  it("không có phần BH: một số còn phải thu", () => {
    const { container } = render(
      <GarageCaseOutstandingCell
        item={caseItem({ outstandingAmount: 600_000 })}
      />,
    );
    expect(flat(container.textContent)).toBe(money(600_000));
    expect(screen.queryByTestId("garage-case-outstanding-split")).toBeNull();
  });

  it("có phần BH: hai dòng KH và BH", () => {
    render(
      <GarageCaseOutstandingCell
        item={caseItem({
          outstandingAmount: 7_500_000,
          customerOutstandingAmount: 2_000_000,
          insurerOutstandingAmount: 5_500_000,
        })}
      />,
    );
    const split = screen.getByTestId("garage-case-outstanding-split");
    expect(flat(split.textContent)).toBe(
      `KH${money(2_000_000)}BH${money(5_500_000)}`,
    );
  });

  it("phiếu chưa hoàn thành: gạch ngang", () => {
    const { container } = render(
      <GarageCaseOutstandingCell
        item={caseItem({ outstandingAmount: null })}
      />,
    );
    expect(container).toHaveTextContent(/^—$/);
  });
});
