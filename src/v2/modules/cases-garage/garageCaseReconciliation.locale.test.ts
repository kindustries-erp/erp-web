import { describe, expect, it } from "vitest";

import { garageCaseReconciliationLocale } from "./garageCaseReconciliation.locale";

const keys = (value: unknown, prefix = ""): string[] =>
  value && typeof value === "object"
    ? Object.entries(value).flatMap(([k, v]) => keys(v, `${prefix}${k}.`))
    : [prefix.slice(0, -1)];

describe("garageCaseReconciliationLocale", () => {
  it("VI và EN có cùng bộ key", () => {
    expect(keys(garageCaseReconciliationLocale.en).sort()).toEqual(
      keys(garageCaseReconciliationLocale.vi).sort(),
    );
  });

  it("hướng dẫn tải file mô tả vùng điền, vùng chỉ xem và dòng phiếu dưới PDV", () => {
    expect(garageCaseReconciliationLocale.vi.export.hint).toContain(
      "Chi tiết trong kỳ",
    );
    expect(garageCaseReconciliationLocale.vi.export.hint).toContain(
      "dòng trống dưới PDV",
    );
    expect(garageCaseReconciliationLocale.vi.export.hint).toContain(
      "VÙNG ĐIỀN",
    );
    expect(garageCaseReconciliationLocale.vi.export.hint).toContain("CHỈ XEM");
    expect(garageCaseReconciliationLocale.en.export.hint).toContain(
      "period detail",
    );
  });
});
