import { describe, expect, it } from "vitest";
import {
  resolveVatRate,
  VatRateStatus,
  vatRateStatus,
  vnDay,
} from "./vatRate.rule";

const RATES = [
  { id: "a", rate: 8, effectiveFrom: "2025-07-01" },
  { id: "b", rate: 10, effectiveFrom: "2027-01-01" },
];

describe("resolveVatRate", () => {
  it.each([
    ["2020-01-01", 8],
    ["2026-12-31T16:59:59Z", 8],
    ["2026-12-31T17:00:00Z", 10],
    ["2027-01-05", 10],
  ])("%s dùng %d%% theo ngày Việt Nam", (at, rate) => {
    expect(resolveVatRate(RATES, at)).toBe(rate);
    expect(resolveVatRate([...RATES].reverse(), at)).toBe(rate);
  });

  it("chưa có mức nào thì null, ngày hỏng thì theo hôm nay", () => {
    expect(resolveVatRate(undefined)).toBeNull();
    expect(resolveVatRate([])).toBeNull();
    expect(vnDay("không phải ngày")).toBe(vnDay());
  });
});

describe("vatRateStatus", () => {
  it("đang áp dụng, sắp áp dụng, đã qua", () => {
    const of = (i: number, day: string) => vatRateStatus(RATES[i]!, RATES, day);
    expect(of(0, "2026-12-31")).toBe(VatRateStatus.CURRENT);
    expect(of(1, "2026-12-31")).toBe(VatRateStatus.UPCOMING);
    expect(of(0, "2027-01-01")).toBe(VatRateStatus.PAST);
  });
});
