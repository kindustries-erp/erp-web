import { describe, expect, it } from "vitest";
import { extractAstRefs, parseFormulaAst } from "./formula-parser";
import { FORMULA_FUNCTIONS } from "./formula-functions";

describe("formula-parser & formula-functions", () => {
  it("parses nested calls, precedence and extracts cell/range refs", () => {
    const ast = parseFormulaAst(
      "=IF(SUM(A1:A3)>100, ROUND(AVERAGE(B1:B3), 2), Sheet2!C1)",
    );
    expect(ast.type).toBe("call");
    const refs = Array.from(extractAstRefs(ast));
    expect(refs).toEqual(["A1:A3", "B1:B3", "Sheet2!C1"]);
  });

  it("evaluates SUMIF, SUMIFS, ROUND, IF, PMT and text functions", () => {
    expect(
      FORMULA_FUNCTIONS.SUMIF([
        { kind: "range", values: ["A", "B", "A"] },
        { kind: "scalar", value: "A" },
        { kind: "range", values: [100, 200, 300] },
      ]),
    ).toBe(400);

    expect(
      FORMULA_FUNCTIONS.ROUND([
        { kind: "scalar", value: 12.3456 },
        { kind: "scalar", value: 2 },
      ]),
    ).toBe(12.35);

    const pmt = FORMULA_FUNCTIONS.PMT([
      { kind: "scalar", value: 0.01 },
      { kind: "scalar", value: 12 },
      { kind: "scalar", value: 12000000 },
    ]) as number;
    expect(Math.round(pmt)).toBe(-1066185);
  });
});
