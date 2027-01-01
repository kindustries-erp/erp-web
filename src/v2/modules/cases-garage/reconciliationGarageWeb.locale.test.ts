import { describe, expect, it } from "vitest";
import { reconciliationGarageWebLocale as locale } from "./reconciliationGarageWeb.locale";

const keys = (value: unknown, prefix = ""): string[] =>
  value && typeof value === "object"
    ? Object.entries(value).flatMap(([k, v]) => keys(v, `${prefix}${k}.`))
    : [prefix];

describe("reconciliationGarageWebLocale", () => {
  it("VI và EN có cùng bộ key", () => {
    expect(keys(locale.en).sort()).toEqual(keys(locale.vi).sort());
  });
});
