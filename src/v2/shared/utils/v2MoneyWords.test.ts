import { describe, expect, it } from "vitest";
import { moneyToWords } from "./v2MoneyWords";

describe("moneyToWords (vi)", () => {
  it.each([
    [1, "Một đồng"],
    [5, "Năm đồng"],
    [15, "Mười lăm đồng"],
    [21, "Hai mươi mốt đồng"],
    [105, "Một trăm lẻ năm đồng"],
    [1000, "Một nghìn đồng"],
    [1005, "Một nghìn không trăm lẻ năm đồng"],
    [100000, "Một trăm nghìn đồng"],
    [1000000, "Một triệu đồng"],
    [100000000, "Một trăm triệu đồng"],
    [
      1234567890,
      "Một tỷ hai trăm ba mươi bốn triệu năm trăm sáu mươi bảy nghìn tám trăm chín mươi đồng",
    ],
  ])("%s → %s", (value, expected) => {
    expect(moneyToWords(value, "vi")).toBe(expected);
  });

  it("chuỗi số có dấu phân cách vẫn đọc đúng", () => {
    expect(moneyToWords("100000", "vi")).toBe("Một trăm nghìn đồng");
  });

  it("0, âm, rỗng hoặc không phải số thì trả về chuỗi rỗng", () => {
    expect(moneyToWords(0, "vi")).toBe("");
    expect(moneyToWords(-5, "vi")).toBe("");
    expect(moneyToWords("", "vi")).toBe("");
    expect(moneyToWords("abc", "vi")).toBe("");
  });
});

describe("moneyToWords (en)", () => {
  it.each([
    [1, "One dong"],
    [15, "Fifteen dong"],
    [21, "Twenty-one dong"],
    [105, "One hundred five dong"],
    [100000, "One hundred thousand dong"],
    [1000000, "One million dong"],
  ])("%s → %s", (value, expected) => {
    expect(moneyToWords(value, "en")).toBe(expected);
  });

  it("0 trả về chuỗi rỗng", () => {
    expect(moneyToWords(0, "en")).toBe("");
  });
});
