import { describe, expect, it } from "vitest";
import { OpexAmountError, validateOpexAmounts } from "./opexAmount.rule";

describe("opexAmount.rule", () => {
  it("chấp nhận số dương, số âm và OJ trống", () => {
    expect(validateOpexAmounts("1000000", "")).toBeNull();
    expect(validateOpexAmounts("1000000.50", "1000000.50")).toBeNull();
    expect(validateOpexAmounts("-500", "-200")).toBeNull();
    expect(validateOpexAmounts("-500", "0")).toBeNull();
  });

  it("báo lỗi định dạng", () => {
    expect(validateOpexAmounts("1,000", "")).toBe(OpexAmountError.INVALID);
    expect(validateOpexAmounts("10.123", "")).toBe(OpexAmountError.INVALID);
    expect(validateOpexAmounts("", "")).toBe(OpexAmountError.INVALID);
  });

  it("OJ khác dấu hoặc vượt số tiền", () => {
    expect(validateOpexAmounts("100", "100.01")).toBe(
      OpexAmountError.OJ_EXCEEDS,
    );
    expect(validateOpexAmounts("100", "-1")).toBe(OpexAmountError.OJ_EXCEEDS);
    expect(validateOpexAmounts("0", "1")).toBe(OpexAmountError.OJ_EXCEEDS);
  });
});
