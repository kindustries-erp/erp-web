import { describe, expect, it } from "vitest";
import { matchesNumberKeyword, parseFlexibleNumber } from "./v2NumberParse";

describe("v2NumberParse", () => {
  it("parses plain, thousand-separated, and decimal numbers with dot or comma", () => {
    expect(parseFlexibleNumber(1250000)).toBe(1250000);
    expect(parseFlexibleNumber("1000000")).toBe(1000000);
    expect(parseFlexibleNumber("1.000.000")).toBe(1000000);
    expect(parseFlexibleNumber("1,000,000")).toBe(1000000);
    expect(parseFlexibleNumber("1 000 000")).toBe(1000000);
    expect(parseFlexibleNumber("500.000")).toBe(500000);
    expect(parseFlexibleNumber("500,000")).toBe(500000);
    expect(parseFlexibleNumber("1.250.000,5")).toBe(1250000.5);
    expect(parseFlexibleNumber("1,250,000.5")).toBe(1250000.5);
    expect(parseFlexibleNumber("10,5")).toBe(10.5);
    expect(parseFlexibleNumber("10.5")).toBe(10.5);
    expect(parseFlexibleNumber("0.500")).toBe(0.5);
    expect(parseFlexibleNumber("0,500")).toBe(0.5);
    expect(parseFlexibleNumber("-1.250.000,75")).toBe(-1250000.75);
  });

  it("returns null for invalid numeric strings", () => {
    expect(parseFlexibleNumber("")).toBeNull();
    expect(parseFlexibleNumber("abc")).toBeNull();
    expect(parseFlexibleNumber("1.2.3")).toBeNull();
    expect(parseFlexibleNumber("12..34")).toBeNull();
    expect(parseFlexibleNumber(NaN)).toBeNull();
  });

  it("matches numeric values against formatted search keywords", () => {
    expect(matchesNumberKeyword(1250000, "1.250.000")).toBe(true);
    expect(matchesNumberKeyword(1250000, "1,250,000")).toBe(true);
    expect(matchesNumberKeyword("1250000", "1.250")).toBe(true);
    expect(matchesNumberKeyword(1250.5, "1.250,5")).toBe(true);
    expect(matchesNumberKeyword(1250.5, "1,250.5")).toBe(true);
    expect(matchesNumberKeyword(1250000, "1.250", true)).toBe(false);
    expect(matchesNumberKeyword(1250000, "1.250.000", true)).toBe(true);
  });
});
