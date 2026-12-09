import { describe, expect, it } from "vitest";
import { SpreadsheetFormulaCategory } from "../domain/enums/spreadsheet.enum";
import { FORMULA_FUNCTION_NAMES } from "./formula-functions";
import {
  formulaCategoryOf,
  groupFormulaCatalog,
} from "./formula-catalog-groups";

describe("groupFormulaCatalog", () => {
  it("mọi hàm hỗ trợ đều thuộc đúng một nhóm", () => {
    const grouped = groupFormulaCatalog().flatMap((g) => g.names);
    expect([...grouped].sort()).toEqual([...FORMULA_FUNCTION_NAMES].sort());
    expect(new Set(grouped).size).toBe(grouped.length);
  });

  it("tra nhóm theo tên hàm", () => {
    expect(formulaCategoryOf("XLOOKUP")).toBe(
      SpreadsheetFormulaCategory.LOOKUP,
    );
    expect(formulaCategoryOf("EOMONTH")).toBe(SpreadsheetFormulaCategory.DATE);
    expect(formulaCategoryOf("NOPE")).toBeUndefined();
  });
});
