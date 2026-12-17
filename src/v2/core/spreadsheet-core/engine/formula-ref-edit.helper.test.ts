import { describe, expect, it } from "vitest";
import {
  applyFunctionAutocomplete,
  canInsertFormulaRef,
  closeOpenParens,
  cycleAbsoluteRefAtCaret,
  extractFormulaHighlightRanges,
  insertOrReplaceRefAtCaret,
} from "./formula-ref-edit.helper";

describe("formula-ref-edit.helper", () => {
  it("inserts and replaces range references at caret during drag", () => {
    expect(canInsertFormulaRef("=SUM(", 5)).toBe(true);
    expect(canInsertFormulaRef("=SUM(A1", 7)).toBe(false);

    const first = insertOrReplaceRefAtCaret("=SUM(", 5, "A1");
    expect(first.nextValue).toBe("=SUM(A1");

    const dragged = insertOrReplaceRefAtCaret(
      first.nextValue,
      first.nextCaret,
      "A1:B3",
      first.span,
    );
    expect(dragged.nextValue).toBe("=SUM(A1:B3");
  });

  it("cycles $A$1 -> A$1 -> $A1 -> A1 with F4", () => {
    const r1 = cycleAbsoluteRefAtCaret("=A1+B2", 3);
    expect(r1?.nextValue).toBe("=$A$1+B2");
    const r2 = cycleAbsoluteRefAtCaret(r1!.nextValue, r1!.nextCaret);
    expect(r2?.nextValue).toBe("=A$1+B2");
    const r3 = cycleAbsoluteRefAtCaret(r2!.nextValue, r2!.nextCaret);
    expect(r3?.nextValue).toBe("=$A1+B2");
    const r4 = cycleAbsoluteRefAtCaret(r3!.nextValue, r3!.nextCaret);
    expect(r4?.nextValue).toBe("=A1+B2");
  });

  it("autocompletes the function prefix before the caret", () => {
    expect(applyFunctionAutocomplete("=su", 3, "SUM")).toEqual({
      nextValue: "=SUM(",
      nextCaret: 5,
    });
    // caret giữa chuỗi: giữ phần sau caret
    expect(applyFunctionAutocomplete("=A1+av+B2", 6, "AVERAGE")).toEqual({
      nextValue: "=A1+AVERAGE(+B2",
      nextCaret: 12,
    });
    // chưa có tiền tố: chèn tại caret
    expect(applyFunctionAutocomplete("=1+", 3, "IF")).toEqual({
      nextValue: "=1+IF(",
      nextCaret: 6,
    });
  });

  it("extracts highlight ranges even from partial formulas", () => {
    const res = extractFormulaHighlightRanges("=SUM(A1:A5", "Sheet1");
    expect(res).toHaveLength(1);
    expect(res[0].range).toEqual({
      start: { row: 0, col: 0 },
      end: { row: 4, col: 0 },
    });
  });

  it("closeOpenParens thêm ngoặc đóng còn thiếu khi commit", () => {
    expect(closeOpenParens("=SUM(A1:A2")).toBe("=SUM(A1:A2)");
    expect(closeOpenParens("=IF(A1>0,ROUND(A1,0")).toBe(
      "=IF(A1>0,ROUND(A1,0))",
    );
    expect(closeOpenParens('=CONCAT("(",A1')).toBe('=CONCAT("(",A1)');
    expect(closeOpenParens('=LEN("a""(b")')).toBe('=LEN("a""(b")');
    expect(closeOpenParens("=SUM(A1:A2)")).toBe("=SUM(A1:A2)");
    expect(closeOpenParens("=SUM(A1))")).toBe("=SUM(A1))");
    expect(closeOpenParens("(1.000)")).toBe("(1.000)");
    expect(closeOpenParens("ghi chú (")).toBe("ghi chú (");
  });
});
