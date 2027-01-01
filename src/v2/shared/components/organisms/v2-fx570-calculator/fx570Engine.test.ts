import { describe, expect, it } from "vitest";
import { evaluateFx570Expression } from "./fx570Engine";
import { formatFx570ExpressionWithCursor } from "./fx570Format.util";

describe("evaluateFx570Expression", () => {
  it("evaluates basic arithmetic, implicit multiplication, and floating-point cleanup", () => {
    const res1 = evaluateFx570Expression("1500000 × 1.1 + 2(3 + 4)", {
      locale: "en",
    });
    expect(res1.ok).toBe(true);
    if (res1.ok) {
      expect(res1.value).toBe(1650014);
      expect(res1.formattedValue).toBe("1,650,014");
    }

    const res2 = evaluateFx570Expression("0.1 + 0.2");
    expect(res2.ok).toBe(true);
    if (res2.ok) expect(res2.value).toBe(0.3);

    const res3 = evaluateFx570Expression("100000 × 10%");
    expect(res3.ok).toBe(true);
    if (res3.ok) expect(res3.value).toBe(10000);
  });

  it("handles DEG, RAD, and GRAD trigonometric functions accurately", () => {
    const degSin = evaluateFx570Expression("sin(30)", { angleMode: "DEG" });
    expect(degSin.ok && degSin.value).toBe(0.5);

    const degCos90 = evaluateFx570Expression("cos(90)", { angleMode: "DEG" });
    expect(degCos90.ok && degCos90.value).toBe(0);

    const radSin = evaluateFx570Expression("sin(π/6)", { angleMode: "RAD" });
    expect(radSin.ok && radSin.value).toBe(0.5);

    const gradSin = evaluateFx570Expression("sin(100)", { angleMode: "GRAD" });
    expect(gradSin.ok && gradSin.value).toBe(1);

    const invSin = evaluateFx570Expression("sin⁻¹(0.5)", { angleMode: "DEG" });
    expect(invSin.ok && invSin.value).toBe(30);
  });

  it("supports powers, roots, logarithms, factorials, and combinatorics", () => {
    expect(evaluateFx570Expression("2^3^2")).toMatchObject({
      ok: true,
      value: 512,
    });
    expect(evaluateFx570Expression("√(16) + ∛(27) + 4²")).toMatchObject({
      ok: true,
      value: 23,
    });
    expect(evaluateFx570Expression("log(100) + ln(e)")).toMatchObject({
      ok: true,
      value: 3,
    });
    expect(evaluateFx570Expression("logBase(2, 8)")).toMatchObject({
      ok: true,
      value: 3,
    });
    expect(evaluateFx570Expression("nthRoot(4, 16)")).toMatchObject({
      ok: true,
      value: 2,
    });
    expect(evaluateFx570Expression("5!")).toMatchObject({
      ok: true,
      value: 120,
    });
    expect(evaluateFx570Expression("5 nCr 2")).toMatchObject({
      ok: true,
      value: 10,
    });
    expect(evaluateFx570Expression("nPr(5, 2)")).toMatchObject({
      ok: true,
      value: 20,
    });
  });

  it("uses Ans, M, and scientific notation correctly", () => {
    const res = evaluateFx570Expression("Ans * 2 + M + 1.5e2", {
      ans: 50,
      memory: 25,
    });
    expect(res).toMatchObject({ ok: true, value: 275 });
  });

  it("returns SyntaxError and MathError appropriately without throwing", () => {
    expect(evaluateFx570Expression("10 / 0")).toMatchObject({
      ok: false,
      errorCode: "MathError",
    });
    expect(evaluateFx570Expression("sqrt(-4)")).toMatchObject({
      ok: false,
      errorCode: "MathError",
    });
    expect(evaluateFx570Expression("log(0)")).toMatchObject({
      ok: false,
      errorCode: "MathError",
    });
    expect(
      evaluateFx570Expression("tan(90)", { angleMode: "DEG" }),
    ).toMatchObject({
      ok: false,
      errorCode: "MathError",
    });
    expect(evaluateFx570Expression("(-1)!")).toMatchObject({
      ok: false,
      errorCode: "MathError",
    });
    expect(evaluateFx570Expression("(1 + 2")).toMatchObject({
      ok: false,
      errorCode: "SyntaxError",
    });
    expect(evaluateFx570Expression("")).toMatchObject({
      ok: false,
      errorCode: "SyntaxError",
    });
  });

  it("evaluates and formats expressions with thousand and decimal separators", () => {
    const viFmt = formatFx570ExpressionWithCursor("10000 * 1.08", 12, "vi");
    expect(viFmt.expression).toBe("10.000 * 1,08");
    expect(
      evaluateFx570Expression(viFmt.expression, { locale: "vi" }),
    ).toMatchObject({
      ok: true,
      value: 10800,
      formattedValue: "10.800",
    });

    const enFmt = formatFx570ExpressionWithCursor("10000 * 1.08", 12, "en");
    expect(enFmt.expression).toBe("10,000 * 1.08");
    expect(
      evaluateFx570Expression(enFmt.expression, { locale: "en" }),
    ).toMatchObject({
      ok: true,
      value: 10800,
      formattedValue: "10,800",
    });

    // Preserves cursor when typing a decimal dot in VI locale
    const typedDot = formatFx570ExpressionWithCursor(
      "10.000.",
      7,
      "vi",
      "10.000",
    );
    expect(typedDot.expression).toBe("10.000,");
    expect(typedDot.cursorPos).toBe(7);

    // Supports semicolon delimiter for 2-arg functions with formatted numbers
    expect(
      evaluateFx570Expression("logBase(2; 8) + 1.000", { locale: "vi" }),
    ).toMatchObject({
      ok: true,
      value: 1003,
    });

    // Sequential keystroke typing of 1500000 in VI must yield 1.500.000 (not 1,5000000)
    let expr = "";
    let cur = 0;
    for (const ch of "1500000") {
      const nextRaw = expr.slice(0, cur) + ch + expr.slice(cur);
      const res = formatFx570ExpressionWithCursor(nextRaw, cur + 1, "vi", expr);
      expr = res.expression;
      cur = res.cursorPos;
    }
    expect(expr).toBe("1.500.000");
  });

  it.each([
    ["-3^2", -9],
    ["-3²", -9],
    ["(-3)^2", 9],
    ["2^-1", 0.5],
    ["2^3^2", 512],
    ["2 × -3^2", -18],
    ["5 - -3", 8],
  ])("binds power tighter than unary minus: %s = %d", (expr, value) => {
    expect(evaluateFx570Expression(expr)).toMatchObject({ ok: true, value });
  });

  it.each([
    ["1000000 + 10%", 1100000],
    ["1000000 - 5%", 950000],
    ["100 + 10% + 10%", 121],
    ["200 × 10%", 20],
    ["100 + 50 × 10%", 105],
    ["100 + (10%)", 100.1],
    ["100 × (1 + 10%)", 110],
    ["10%", 0.1],
  ])(
    "applies %% to the left side only right after +/-: %s = %d",
    (e, value) => {
      expect(evaluateFx570Expression(e)).toMatchObject({ ok: true, value });
    },
  );
});
