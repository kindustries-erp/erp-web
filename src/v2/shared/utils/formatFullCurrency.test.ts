import { describe, expect, it } from "vitest";
import { formatFullCurrency } from "./formatFullCurrency";

describe("formatFullCurrency", () => {
  it("giữ đủ số, phân cách hàng nghìn kiểu vi-VN và có ký hiệu ₫", () => {
    expect(formatFullCurrency(1234567890)).toBe("1.234.567.890 ₫");
  });

  it("số 0 và số nhỏ vẫn có ₫", () => {
    expect(formatFullCurrency(0)).toBe("0 ₫");
    expect(formatFullCurrency(950)).toBe("950 ₫");
  });
});
