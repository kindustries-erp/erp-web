import { describe, expect, it } from "vitest";
import { checkSections } from "../../test/vehicleReception.fixtures";
import { CheckResult, CheckResultType } from "../types/vehicleReception.types";
import {
  hasAnyResult,
  printColumns,
  printDateParts,
  splitPrintSections,
} from "./receptionPrintLayout.rule";

describe("receptionPrintLayout.rule", () => {
  it("tách khối theo vị trí mẫu, khối lạ vào extra", () => {
    const sections = [
      ...checkSections(),
      { ...checkSections()[0], sectionCode: "CUSTOM_X" },
    ];
    const r = splitPrintSections(sections);
    expect(r.slots.interior?.sectionCode).toBe("INTERIOR");
    expect(r.slots.belongings?.sectionCode).toBe("BELONGINGS");
    expect(r.extra.map((s) => s.sectionCode)).toEqual(["CUSTOM_X"]);
  });

  it("cột in theo kiểu kết quả", () => {
    expect(printColumns(CheckResultType.OK_NG)).toEqual([
      CheckResult.OK,
      CheckResult.NG,
    ]);
    expect(printColumns(CheckResultType.YES_NO)).toEqual([
      CheckResult.YES,
      CheckResult.NO,
    ]);
    expect(printColumns(CheckResultType.CHECK)).toEqual([CheckResult.CHECKED]);
  });

  it("hasAnyResult và printDateParts", () => {
    expect(hasAnyResult(checkSections())).toBe(true);
    expect(hasAnyResult([])).toBe(false);
    expect(printDateParts(null)).toBeNull();
    const parts = printDateParts(new Date(2026, 11, 3, 8, 5).toISOString());
    expect(parts).toEqual({ d: "03", m: "12", y: "2026", time: "08:05" });
  });
});
