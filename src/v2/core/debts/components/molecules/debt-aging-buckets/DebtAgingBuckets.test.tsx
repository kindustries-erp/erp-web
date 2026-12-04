import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import "../../../debts.locale";
import { debtAmountsFixture } from "../../../test/debts.fixtures";
import { DebtAgingBuckets } from "./DebtAgingBuckets";

describe("DebtAgingBuckets", () => {
  it("hiện đủ 4 nhóm với nhãn và số tiền", () => {
    render(<DebtAgingBuckets amounts={debtAmountsFixture} />);
    expect(screen.getByTestId("debt-aging-aging0_30")).toHaveTextContent(
      "0–30 ngày",
    );
    expect(screen.getByTestId("debt-aging-agingOver90")).toHaveTextContent(
      "5.000.000 đ",
    );
    expect(screen.getByTestId("debt-aging-aging61_90")).toHaveTextContent(
      "0 đ",
    );
  });

  it("thanh tỷ trọng theo tổng; tổng 0 không lỗi", () => {
    const { container } = render(
      <DebtAgingBuckets
        amounts={{ aging0_30: 0, aging31_60: 0, aging61_90: 0, agingOver90: 0 }}
      />,
    );
    container
      .querySelectorAll<HTMLElement>("[style]")
      .forEach((bar) => expect(bar.style.width).toBe("0%"));
  });
});
