import { describe, expect, it } from "vitest";

import { reconciliationGarageLocale } from "./reconciliationGarage.locale";

const keys = (value: unknown, prefix = ""): string[] =>
  value && typeof value === "object"
    ? Object.entries(value).flatMap(([k, v]) => keys(v, `${prefix}${k}.`))
    : [prefix.slice(0, -1)];

describe("reconciliationGarageLocale", () => {
  it("VI và EN có cùng bộ key", () => {
    expect(keys(reconciliationGarageLocale.en).sort()).toEqual(
      keys(reconciliationGarageLocale.vi).sort(),
    );
  });

  it("hướng dẫn tải file mô tả vùng điền, vùng chỉ xem và dòng phiếu dưới PDV", () => {
    expect(reconciliationGarageLocale.vi.export.hint).toContain(
      "Chi tiết trong kỳ",
    );
    expect(reconciliationGarageLocale.vi.export.hint).toContain(
      "dòng trống dưới PDV",
    );
    expect(reconciliationGarageLocale.vi.export.hint).toContain("VÙNG ĐIỀN");
    expect(reconciliationGarageLocale.vi.export.hint).toContain("CHỈ XEM");
    expect(reconciliationGarageLocale.en.export.hint).toContain(
      "period detail",
    );
  });
});
