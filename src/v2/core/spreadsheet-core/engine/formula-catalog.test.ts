import { describe, expect, it } from "vitest";
import { FORMULA_FUNCTION_NAMES } from "./formula-functions";
import { FORMULA_CATALOG, getActiveFormulaContext } from "./formula-catalog";

describe("formula-catalog", () => {
  it("documents every supported formula function including IFERROR", () => {
    for (const fnName of FORMULA_FUNCTION_NAMES) {
      expect(FORMULA_CATALOG[fnName]).toBeDefined();
      expect(FORMULA_CATALOG[fnName].summaryVi.length).toBeGreaterThan(5);
    }
  });

  it("detects autocomplete prefix and active parameter index in nested calls", () => {
    const ac = getActiveFormulaContext("=su", 3);
    expect(ac?.kind).toBe("autocomplete");
    if (ac?.kind === "autocomplete") {
      expect(ac.matches.map((m) => m.name)).toContain("SUM");
    }

    const sig1 = getActiveFormulaContext("=IF(A1>0, ", 10);
    expect(sig1?.kind).toBe("signature");
    if (sig1?.kind === "signature") {
      expect(sig1.fn.name).toBe("IF");
      expect(sig1.paramIndex).toBe(1);
    }

    const sigNested = getActiveFormulaContext(
      "=IF(SUM(A1:A3)>10, ROUND(B1, ",
      29,
    );
    expect(sigNested?.kind).toBe("signature");
    if (sigNested?.kind === "signature") {
      expect(sigNested.fn.name).toBe("ROUND");
      expect(sigNested.paramIndex).toBe(1);
    }
  });
});
