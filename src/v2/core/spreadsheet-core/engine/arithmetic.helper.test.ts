import { describe, expect, it } from "vitest";
import { evaluateArithmetic } from "./arithmetic.helper";

describe("evaluateArithmetic", () => {
  it.each([
    ["=1200000+300000", 1_500_000],
    ["=1.200.000 + 300.000", 1_500_000],
    ["=(5000000-200000)*50%", 2_400_000],
    ["=-5+7/2", -1.5],
    ["=1.5*2", 3],
  ])("%s", (formula, expected) => {
    expect(evaluateArithmetic(formula)).toBe(expected);
  });

  it.each(["=A1+2", "=SUM(1,2)", "=1/0", "=1+", "1+2", '="a"', "=1>0", "="])(
    "từ chối %s",
    (formula) => expect(evaluateArithmetic(formula)).toBeNull(),
  );
});
