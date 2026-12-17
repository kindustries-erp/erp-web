import { describe, expect, it } from "vitest";
import { buildGarageCaseCostParts } from "./garageCaseCostParts";

const costBreakdown = {
  parts: 100,
  outsource: 200,
  commission: 500,
  other: 0,
  generalCommission: 90,
  unreconciled: 0,
};
const sum = (parts: { amount: number }[]) =>
  parts.reduce((total, part) => total + part.amount, 0);
const keys = (parts: { key: string }[]) => parts.map((part) => part.key);

describe("buildGarageCaseCostParts", () => {
  it("sổ khớp phiếu: TK 1543 hiện thành HH giám định viên và môi giới", () => {
    const parts = buildGarageCaseCostParts({
      costBreakdown,
      commissionSplit: { assessor: 150, broker: 350 },
    });

    expect(keys(parts)).not.toContain("commission");
    expect(keys(parts)).toContain("assessorCommission");
    expect(sum(parts)).toBe(890);
  });

  it("sổ lệch phiếu: giữ một dòng hoa hồng gộp; HH chung vẫn là dòng riêng", () => {
    const parts = buildGarageCaseCostParts({
      costBreakdown,
      commissionSplit: null,
    });

    expect(parts.find((p) => p.key === "commission")?.amount).toBe(500);
    expect(parts.find((p) => p.key === "generalCommission")?.amount).toBe(90);
    expect(sum(parts)).toBe(890);
  });

  it("chưa có cơ cấu chi phí thì rỗng", () => {
    expect(
      buildGarageCaseCostParts({ costBreakdown: null, commissionSplit: null }),
    ).toEqual([]);
  });
});
