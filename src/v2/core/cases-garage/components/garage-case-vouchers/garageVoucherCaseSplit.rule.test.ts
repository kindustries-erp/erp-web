import { describe, expect, it } from "vitest";

import {
  applyEvenSplit,
  applyRevenueSplit,
  canSplitByRevenue,
  isCaseSplitOverBalance,
  remainingCaseSplit,
  splitByRevenue,
  splitEvenly,
  suggestCaseSplitAmount,
  sumCaseSplits,
  validateCaseContentRequirement,
  validateCaseSplits,
} from "./garageVoucherCaseSplit.rule";

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

describe("garageVoucherCaseSplit.rule", () => {
  it("tổng, phần còn lại và gợi ý", () => {
    const splits = [
      { caseId: "a", amount: 300 },
      { caseId: "b", amount: null },
    ];
    expect(sumCaseSplits(splits)).toBe(300);
    expect(remainingCaseSplit(1000, splits)).toBe(700);
    expect(remainingCaseSplit(200, splits)).toBe(0);
    expect(suggestCaseSplitAmount(1000, splits, 500)).toBe(500);
    expect(suggestCaseSplitAmount(1000, splits, 900)).toBe(700);
    expect(suggestCaseSplitAmount(1000, splits, null)).toBe(700);
  });

  it("kiểm lỗi", () => {
    expect(validateCaseSplits(1000, [])).toEqual([]);
    expect(
      validateCaseSplits(1000, [
        { caseId: "a", amount: 600 },
        { caseId: "b", amount: 400 },
      ]),
    ).toEqual([]);
    expect(
      validateCaseSplits(1000, [
        { caseId: "a", amount: 600 },
        { caseId: "a", amount: 500 },
        { caseId: null, amount: 0 },
      ]).sort(),
    ).toEqual(
      ["DUPLICATE_CASE", "INVALID_AMOUNT", "MISSING_CASE", "OVER_TOTAL"].sort(),
    );
  });

  it("chia đều: phần lẻ vào dòng đầu, tổng khớp", () => {
    expect(splitEvenly(1000, 3)).toEqual([334, 333, 333]);
    expect(splitEvenly(1000, 1)).toEqual([1000]);
    expect(splitEvenly(1000, 0)).toEqual([]);
    expect(sum(splitEvenly(1_000_001, 7))).toBe(1_000_001);
  });

  it("chia theo doanh thu: phần dư lớn nhất, tổng khớp", () => {
    expect(splitByRevenue(1000, [1, 1, 1])).toEqual([334, 333, 333]);
    expect(splitByRevenue(1000, [3_000_000, 1_000_000])).toEqual([750, 250]);
    const r = splitByRevenue(999_999, [123, 456, 789]);
    expect(r && sum(r)).toBe(999_999);
    expect(splitByRevenue(1000, [500])).toEqual([1000]);
    expect(splitByRevenue(1000, [0, 200])).toEqual([0, 1000]);
  });

  it("doanh thu bằng 0 thì không chia được", () => {
    expect(splitByRevenue(1000, [0, 0])).toBeNull();
    expect(splitByRevenue(1000, [])).toBeNull();
    expect(canSplitByRevenue([0, null])).toBe(false);
    expect(canSplitByRevenue([0, 10])).toBe(true);
  });

  it("validateCaseContentRequirement: khớp rule API cho CASE_LINKED và CASE_REQUIRED", () => {
    expect(validateCaseContentRequirement("1. KH thanh toán", false, "")).toBe(
      "CASE_REQUIRED",
    );
    expect(
      validateCaseContentRequirement("1. KH thanh toán", false, "Thu trước"),
    ).toBeNull();
    expect(
      validateCaseContentRequirement("1. KH thanh toán", true, ""),
    ).toBeNull();
    expect(
      validateCaseContentRequirement("6.1. HH môi giới", false, "Lý do"),
    ).toBe("CASE_LINKED");
    expect(validateCaseContentRequirement("13. Khác", false, "")).toBeNull();
  });
});

describe("garageVoucherCaseSplit.rule áp chia nhanh", () => {
  const items = [
    { key: "1", caseId: "a", amount: 10, revenue: 300, balance: 100 },
    { key: "2", caseId: "b", amount: 10, revenue: 100, balance: null },
  ];

  it("chia đều và theo doanh thu ghi đè số tiền", () => {
    expect(applyEvenSplit(items, 1001).map((i) => i.amount)).toEqual([
      501, 500,
    ]);
    expect(applyRevenueSplit(items, 1000).map((i) => i.amount)).toEqual([
      750, 250,
    ]);
    const zero = items.map((i) => ({ ...i, revenue: 0 }));
    expect(applyRevenueSplit(zero, 1000)).toBe(zero);
  });

  it("cảnh báo khi vượt còn nợ", () => {
    expect(isCaseSplitOverBalance({ ...items[0], amount: 101 })).toBe(true);
    expect(isCaseSplitOverBalance({ ...items[0], amount: 100 })).toBe(false);
    expect(isCaseSplitOverBalance({ ...items[1], amount: 9e9 })).toBe(false);
  });
});
