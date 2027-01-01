import { describe, expect, it } from "vitest";
import { debtMonthsFixture } from "../../test/debts.fixtures";
import { formatDebtMonthAmount, sumDebtMonths } from "./debtMonths.rule";

describe("debtMonths.rule", () => {
  it("cộng đủ các tháng theo từng chiều", () => {
    expect(sumDebtMonths(debtMonthsFixture)).toEqual({
      receivable: {
        total: 100_000_000,
        paid: 60_000_000,
        remaining: 40_000_000,
        caseCount: 9,
        remainingBy: { customer: 32_000_000, insurer: 8_000_000 },
      },
      payable: {
        total: 80_000_000,
        paid: 30_000_000,
        remaining: 50_000_000,
        caseCount: 5,
        remainingBy: {
          parts: 29_000_000,
          outsource: 14_000_000,
          commission: 7_000_000,
          unclassified: 2_000_000,
        },
      },
    });
    expect(sumDebtMonths([]).receivable.total).toBe(0);
  });

  it("tiền lẻ dưới 1 đồng thì làm tròn", () => {
    expect(formatDebtMonthAmount(1_234.92)).toBe("1.235 đ");
  });
});
