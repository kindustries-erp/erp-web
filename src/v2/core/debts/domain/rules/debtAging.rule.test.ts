import { describe, expect, it } from "vitest";
import {
  debtAgingBucketOf,
  debtAgingToneOfDays,
  debtHorizonTone,
  debtOverdueAmount,
  debtPaidRate,
} from "./debtAging.rule";
import { DEBT_AGING_HORIZONS } from "../types/debtAnalytics.types";

describe("debtAging.rule", () => {
  it.each([
    [0, "aging0_30"],
    [30, "aging0_30"],
    [31, "aging31_60"],
    [60, "aging31_60"],
    [61, "aging61_90"],
    [90, "aging61_90"],
    [91, "agingOver90"],
    [-5, "aging0_30"],
    [Number.NaN, "aging0_30"],
    [30.9, "aging0_30"],
  ])("%s ngày -> %s", (days, bucket) => {
    expect(debtAgingBucketOf(days)).toBe(bucket);
  });

  it("sắc thái theo tuổi nợ, không có xanh dương", () => {
    expect(debtAgingToneOfDays(10)).toBe("emerald");
    expect(debtAgingToneOfDays(45)).toBe("orange");
    expect(debtAgingToneOfDays(75)).toBe("amber");
    expect(debtAgingToneOfDays(120)).toBe("rose");
    DEBT_AGING_HORIZONS.forEach((h) =>
      expect(debtHorizonTone(h)).not.toMatch(/blue/),
    );
  });

  it("quá hạn = 31–60 + 61–90 + trên 90", () => {
    expect(
      debtOverdueAmount({ aging31_60: 1, aging61_90: 2, agingOver90: 3 }),
    ).toBe(6);
  });

  it("tỷ lệ đã thanh toán, tổng 0 thì 0", () => {
    expect(debtPaidRate({ totalAmount: 0, paidAmount: 5 })).toBe(0);
    expect(debtPaidRate({ totalAmount: 3, paidAmount: 1 })).toBe(33.3);
    expect(debtPaidRate({ totalAmount: 100, paidAmount: 100 })).toBe(100);
  });
});
