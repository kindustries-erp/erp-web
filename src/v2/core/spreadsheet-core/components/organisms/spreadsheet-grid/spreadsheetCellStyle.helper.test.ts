import { describe, expect, it } from "vitest";
import type { CellStyle, EvaluatedCell } from "../../../model";
import { buildGridCellStyle } from "./spreadsheetCellStyle.helper";

const cell = (style: CellStyle): EvaluatedCell => ({
  raw: "x",
  value: "x",
  display: "x",
  isFormula: false,
  style,
});

describe("buildGridCellStyle", () => {
  it("gộp gạch chân và gạch ngang", () => {
    const out = buildGridCellStyle({
      width: 100,
      evalCell: cell({ underline: true, strike: true }),
      isSelected: false,
    });
    expect(out.textDecorationLine).toBe("underline line-through");
  });

  it("chỉ gạch ngang", () => {
    const out = buildGridCellStyle({
      width: 100,
      evalCell: cell({ strike: true }),
      isSelected: false,
    });
    expect(out.textDecorationLine).toBe("line-through");
  });

  it("cột cố định thì sticky với left đúng; cột thường không sticky", () => {
    const sticky = buildGridCellStyle({
      width: 100,
      isSelected: false,
      stickyLeft: 156,
    });
    expect(sticky).toMatchObject({ position: "sticky", left: 156 });
    expect(
      buildGridCellStyle({ width: 100, isSelected: false }).position,
    ).toBeUndefined();
  });
});
