import { describe, expect, it } from "vitest";
import { lookupV2ModuleKey, walkV2Dictionary } from "@/v2/shared/locales";
import "./debtsGarage.locale";
import { debtsGarageEn } from "./locales/debtsGarage.en";
import { debtsGarageVi } from "./locales/debtsGarage.vi";

const leafPaths = (obj: object, prefix: string[] = []): string[][] =>
  Object.entries(obj).flatMap(([k, v]) =>
    typeof v === "object" ? leafPaths(v, [...prefix, k]) : [[...prefix, k]],
  );

describe("debts-garage locale", () => {
  it("đăng ký namespace v2.debtsGarage", () => {
    expect(lookupV2ModuleKey("vi", "v2.debtsGarage.tabs.overview")).toBe(
      "Tổng quan",
    );
    expect(lookupV2ModuleKey("en", "v2.debtsGarage.tabs.payable")).toBe(
      "Payable",
    );
  });

  it("EN đủ khóa như VI", () => {
    for (const path of leafPaths(debtsGarageVi)) {
      expect(walkV2Dictionary(debtsGarageEn, path)).toBeTruthy();
    }
  });
});
