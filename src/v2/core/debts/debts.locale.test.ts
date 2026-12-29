import { describe, expect, it } from "vitest";
import { lookupV2ModuleKey, walkV2Dictionary } from "@/v2/shared/locales";
import "./debts.locale";
import { debtsEn } from "./locales/debts.en";
import { debtsVi } from "./locales/debts.vi";
import {
  DEBT_GROUP_BY,
  DEBT_INVOICE_STATUSES,
} from "./domain/types/debtGroup.types";
import {
  DEBT_AGING_HORIZONS,
  DEBT_EXCESS_KINDS,
  DEBT_FORECAST_HORIZONS,
} from "./domain/types/debtAnalytics.types";
import { DEBT_AGING_BUCKETS } from "./domain/rules/debtAging.rule";

const leafPaths = (obj: object, prefix: string[] = []): string[][] =>
  Object.entries(obj).flatMap(([k, v]) =>
    typeof v === "object" ? leafPaths(v, [...prefix, k]) : [[...prefix, k]],
  );

describe("debts locale", () => {
  it("đăng ký namespace v2.debts", () => {
    expect(lookupV2ModuleKey("vi", "v2.debts.groupBy.vehicle")).toBe("Xe");
    expect(lookupV2ModuleKey("en", "v2.debts.direction.PAYABLE")).toBe(
      "Payable",
    );
  });

  it("EN đủ khóa như VI", () => {
    for (const path of leafPaths(debtsVi)) {
      expect(walkV2Dictionary(debtsEn, path)).toBeTruthy();
    }
  });

  it("có nhãn và dòng giải thích cho mọi loại thu, chi vượt", () => {
    DEBT_EXCESS_KINDS.forEach((k) => {
      expect(debtsVi.excess.kinds[k]).toBeTruthy();
      expect(debtsVi.excess.hints[k]).toBeTruthy();
    });
  });

  it("có nhãn cho mọi tình trạng hóa đơn", () => {
    DEBT_INVOICE_STATUSES.forEach((k) =>
      expect(debtsVi.invoice.status[k]).toBeTruthy(),
    );
  });

  it("có nhãn cho mọi cách gộp, nhóm tuổi nợ và mốc", () => {
    DEBT_GROUP_BY.forEach((k) => expect(debtsVi.groupBy[k]).toBeTruthy());
    DEBT_AGING_BUCKETS.forEach((k) => expect(debtsVi.aging[k]).toBeTruthy());
    [...DEBT_AGING_HORIZONS, ...DEBT_FORECAST_HORIZONS].forEach((k) =>
      expect(debtsVi.horizons[k]).toBeTruthy(),
    );
    DEBT_AGING_HORIZONS.forEach((k) =>
      expect(debtsVi.horizonBadges[k]).toBeTruthy(),
    );
  });
});
