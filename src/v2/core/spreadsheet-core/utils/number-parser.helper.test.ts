import { SpreadsheetCellFormat } from "../model";
import { describe, expect, it } from "vitest";
import { parseSmartNumber } from "./number-parser.helper";

describe("parseSmartNumber", () => {
  it("parses US and VN thousand/decimal separators consistently", () => {
    expect(parseSmartNumber("1,234,567.89")).toMatchObject({
      isNumeric: true,
      numericValue: 1234567.89,
      raw: "1234567.89",
    });
    expect(parseSmartNumber("1.234.567,89")).toMatchObject({
      isNumeric: true,
      numericValue: 1234567.89,
      raw: "1234567.89",
    });
    expect(parseSmartNumber("1 234 567,5")).toMatchObject({
      isNumeric: true,
      numericValue: 1234567.5,
    });
  });

  it("handles single separator 3-digit thousand vs 0.xxx decimal", () => {
    expect(parseSmartNumber("1.234").numericValue).toBe(1234);
    expect(parseSmartNumber("1,234").numericValue).toBe(1234);
    expect(parseSmartNumber("0.123").numericValue).toBe(0.123);
    expect(parseSmartNumber("0,123").numericValue).toBe(0.123);
    expect(parseSmartNumber("12,5").numericValue).toBe(12.5);
  });

  it("handles accounting negatives, currency suffixes and percentages", () => {
    expect(parseSmartNumber("(1.500.000đ)")).toMatchObject({
      isNumeric: true,
      numericValue: -1500000,
      suggestedFormat: SpreadsheetCellFormat.CURRENCY_VND,
    });
    expect(parseSmartNumber("12,5%")).toMatchObject({
      isNumeric: true,
      numericValue: 0.125,
      suggestedFormat: SpreadsheetCellFormat.PERCENT,
    });
  });

  it("preserves formulas, escaped strings and leading-zero phone/SKU codes", () => {
    expect(parseSmartNumber("=SUM(A1:A5)").isNumeric).toBe(false);
    expect(parseSmartNumber("'00123").isNumeric).toBe(false);
    expect(parseSmartNumber("0912345678").isNumeric).toBe(false);
    expect(parseSmartNumber("VT-001").isNumeric).toBe(false);
  });
});
