import { describe, expect, it } from "vitest";
import { evaluateCalculatorExpression } from "./V2UniversalSearchCalculator.util";

describe("evaluateCalculatorExpression", () => {
  it("tính đúng các phép toán cơ bản và thứ tự ưu tiên", () => {
    expect(evaluateCalculatorExpression("150000 * 1.1", "vi")).toEqual({
      expression: "150000 * 1.1",
      value: 165000,
      rawValue: "165000",
      formattedValue: "165.000",
    });

    expect(evaluateCalculatorExpression("2 + 3 * 4", "en")).toEqual({
      expression: "2 + 3 * 4",
      value: 14,
      rawValue: "14",
      formattedValue: "14",
    });

    expect(evaluateCalculatorExpression("(500 - 100) / 4", "en")).toEqual({
      expression: "(500 - 100) / 4",
      value: 100,
      rawValue: "100",
      formattedValue: "100",
    });
  });

  it("hỗ trợ ký hiệu ×, ÷, phần trăm % và tiền tố =", () => {
    expect(evaluateCalculatorExpression("100000 × 10%", "vi")?.value).toBe(
      10000,
    );
    expect(
      evaluateCalculatorExpression("=100000 * (1 + 10%)", "vi")?.value,
    ).toBe(110000);
    expect(evaluateCalculatorExpression("150 ÷ 3", "en")?.value).toBe(50);
    expect(evaluateCalculatorExpression("-5 + 12", "en")?.value).toBe(7);
  });

  it("xử lý sai số dấu phẩy động (0.1 + 0.2 = 0.3)", () => {
    const res = evaluateCalculatorExpression("0.1 + 0.2", "en");
    expect(res?.value).toBe(0.3);
    expect(res?.rawValue).toBe("0.3");
  });

  it("bỏ qua số đơn thuần, chuỗi tìm kiếm thông thường hoặc biểu thức lỗi / chia 0", () => {
    expect(evaluateCalculatorExpression("2024")).toBeNull();
    expect(evaluateCalculatorExpression("-15")).toBeNull();
    expect(evaluateCalculatorExpression("HD001")).toBeNull();
    expect(evaluateCalculatorExpression("đơn bán hàng")).toBeNull();
    expect(evaluateCalculatorExpression("10 / 0")).toBeNull();
    expect(evaluateCalculatorExpression("10 +")).toBeNull();
    expect(evaluateCalculatorExpression("(1 + 2")).toBeNull();
  });

  it("cộng/trừ % tính theo số đứng trước, nhân/chia giữ nguyên", () => {
    const value = (expr: string) =>
      evaluateCalculatorExpression(expr, "en")?.value;
    expect(value("1000000 + 10%")).toBe(1100000);
    expect(value("1000000 - 5%")).toBe(950000);
    expect(value("200 * 10%")).toBe(20);
    expect(value("100 + 50 * 10%")).toBe(105);
  });
});
