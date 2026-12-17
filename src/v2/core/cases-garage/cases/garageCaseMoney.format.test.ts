import { describe, expect, it } from "vitest";
import { formatGarageMoney } from "./garageCaseMoney.format";

const plain = (value: unknown) => formatGarageMoney(value).replace(/\s/g, " ");

describe("formatGarageMoney", () => {
  it("định dạng VND không số lẻ", () => {
    expect(plain(1200000.4)).toBe("1.200.000 ₫");
    expect(plain("-500")).toBe("-500 ₫");
  });

  it.each([null, undefined, ""])("giá trị trống %s là 0", (value) => {
    expect(plain(value)).toBe("0 ₫");
  });
});
