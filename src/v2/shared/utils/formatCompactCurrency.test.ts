import { describe, expect, it } from "vitest";
import { formatCompactCurrency } from "./formatCompactCurrency";

describe("formatCompactCurrency", () => {
  it("rút gọn theo tỷ và triệu", () => {
    expect(formatCompactCurrency(1_500_000_000)).toBe("1.5 tỷ ₫");
    expect(formatCompactCurrency(2_000_000)).toBe("2M ₫");
  });

  it("dưới một triệu thì ghi đủ số có dấu chấm nhóm", () => {
    expect(formatCompactCurrency(12_345)).toBe("12.345 ₫");
    expect(formatCompactCurrency(0)).toBe("0 ₫");
  });
});
