import { describe, expect, it } from "vitest";

import { garageCaseSyncLocale } from "./garageCaseSync.locale";
import { garageCasesPageLocale } from "./garageCasesPage.locale";

const keys = (value: unknown, prefix = ""): string[] =>
  value && typeof value === "object"
    ? Object.entries(value).flatMap(([k, v]) => keys(v, `${prefix}${k}.`))
    : [prefix.slice(0, -1)];

describe("garageCaseSyncLocale", () => {
  it("VI và EN có cùng bộ key", () => {
    expect(keys(garageCaseSyncLocale.en).sort()).toEqual(
      keys(garageCaseSyncLocale.vi).sort(),
    );
  });

  it("có đủ chữ cho nút và drawer đồng bộ Phiếu dịch vụ OJ", () => {
    for (const lang of [garageCaseSyncLocale.vi, garageCaseSyncLocale.en]) {
      expect(Object.keys(lang.oj).sort()).toEqual([
        "button",
        "description",
        "notice",
        "title",
      ]);
    }
  });
});

describe("garageCasesPageLocale: tab Phiếu dịch vụ OJ", () => {
  it("VI và EN đều có tên tab", () => {
    const tabs = (lang: unknown) =>
      (lang as { tabs: Record<string, string> }).tabs.oj;
    expect(tabs(garageCasesPageLocale.vi)).toBe("Phiếu dịch vụ OJ");
    expect(tabs(garageCasesPageLocale.en)).toBe("OJ service orders");
  });
});
