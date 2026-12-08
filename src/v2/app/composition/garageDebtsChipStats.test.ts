import { describe, expect, it } from "vitest";
import { debtsAnalyticsFixture } from "@/v2/modules/debts-garage/test/debtsGarage.fixtures";
import { buildGarageDebtsChipStats } from "./garageDebtsChipStats";

const t = (_key: string, fallback: string) => fallback;
const amounts = (receivable: number, payable: number) => ({
  receivable,
  payable,
  net: receivable - payable,
});
const analytics = {
  summary: debtsAnalyticsFixture.summary,
  timeHorizons: {
    nextWeekDue: amounts(0, 0),
    nextMonthDue: amounts(25, 0),
    overdue31To60: amounts(50, 0),
    overdue61To90: amounts(15, 0),
    criticalOverdue90Plus: amounts(10, 0),
  },
};

describe("buildGarageDebtsChipStats", () => {
  it("chưa có dữ liệu thì không có số liệu", () => {
    expect(buildGarageDebtsChipStats(undefined, t)).toEqual({
      overviewRows: [],
    });
  });

  it("Phải thu có 5 mốc tuổi nợ kèm tỷ trọng; chiều không có nợ thì 0%", () => {
    const stats = buildGarageDebtsChipStats(analytics, t);
    const aging = stats.receivable!.tooltipRows.slice(-5);
    expect(aging.map((row) => row.share)).toEqual([0, 25, 50, 15, 10]);
    expect(aging[2]?.value).toBe("50 ₫ · 50%");
    expect(
      stats.payable!.tooltipRows.slice(-5).map((row) => row.share),
    ).toEqual([0, 0, 0, 0, 0]);
  });

  it("mỗi chip công nợ có tiêu đề ở đầu khối tổng hợp (dòng không có value)", () => {
    const stats = buildGarageDebtsChipStats(analytics, t);
    for (const chip of [stats.receivable!, stats.payable!]) {
      expect(chip.tooltipRows[0]?.label).toBe("Tổng hợp công nợ");
      expect(chip.tooltipRows[0]?.value).toBeUndefined();
    }
  });

  it("Tổng quan có số quá 30 ngày và thanh chồng", () => {
    const row = buildGarageDebtsChipStats(analytics, t).overviewRows.find(
      (item) => item.label === "Phải thu quá 30 ngày",
    );
    expect(row?.value).toBe("75 ₫");
    expect(row?.segments).toHaveLength(5);
  });
});
