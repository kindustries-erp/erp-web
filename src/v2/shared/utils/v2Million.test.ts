import { describe, expect, it } from "vitest";
import { formatMillion, formatSignedMillion } from "./v2Million";

describe("formatMillion", () => {
  it("làm tròn đến triệu, dưới 10 triệu giữ một số lẻ", () => {
    expect(formatMillion(3_879_720_620)).toBe("3.880");
    expect(formatMillion(2_540_000)).toBe("2,5");
    expect(formatMillion(0)).toBe("0");
  });

  it("dấu của số âm và chênh lệch", () => {
    expect(formatMillion(-12_000_000)).toBe("−12");
    expect(formatMillion(-1_000)).toBe("0");
    expect(formatSignedMillion(12_000_000)).toBe("+12");
    expect(formatSignedMillion(-12_000_000)).toBe("−12");
    expect(formatSignedMillion(0)).toBe("0");
  });
});
