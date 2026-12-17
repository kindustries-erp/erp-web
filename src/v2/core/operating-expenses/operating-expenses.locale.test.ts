import { describe, expect, it } from "vitest";
import { lookupV2ModuleKey, walkV2Dictionary } from "@/v2/shared/locales";
import "./operating-expenses.locale";
import { operatingExpensesEn } from "./locales/operatingExpenses.en";
import { operatingExpensesVi } from "./locales/operatingExpenses.vi";
import { OPEX_CATEGORY_PRESETS } from "./domain/rules/costGroup.rule";

const leafPaths = (obj: object, prefix: string[] = []): string[][] =>
  Object.entries(obj).flatMap(([k, v]) =>
    typeof v === "object" ? leafPaths(v, [...prefix, k]) : [[...prefix, k]],
  );

describe("operating-expenses locale", () => {
  it("đăng ký namespace v2.operatingExpenses", () => {
    expect(
      lookupV2ModuleKey("vi", "v2.operatingExpenses.costGroups.COGS"),
    ).toBe("Giá vốn");
    expect(lookupV2ModuleKey("en", "v2.operatingExpenses.fields.amount")).toBe(
      "Amount",
    );
  });

  it("EN đủ khóa như VI", () => {
    for (const path of leafPaths(operatingExpensesVi)) {
      expect(walkV2Dictionary(operatingExpensesEn, path)).toBeTruthy();
    }
  });

  it("mọi danh mục preset có nhãn", () => {
    Object.values(OPEX_CATEGORY_PRESETS)
      .flat()
      .forEach((k) =>
        expect(
          (operatingExpensesVi.categories as Record<string, string>)[k],
        ).toBeTruthy(),
      );
  });
});
