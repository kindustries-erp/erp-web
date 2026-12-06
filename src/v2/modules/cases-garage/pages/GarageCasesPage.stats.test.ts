import { describe, expect, it } from "vitest";
import type { CasesDashboardPeriodKpi } from "../domain/casesDashboard.type";
import { buildGarageCasesTabStats } from "./GarageCasesPage.stats";

const count = (vehicles: number, amount: number) => ({
  vehicles,
  cases: vehicles,
  amount,
});

const period = {
  totalVehicles: 12,
  totalCases: 15,
  revenue: 80_000_000,
  outstandingAmount: 5_000_000,
  stages: {
    intake: count(3, 0),
    quotation: count(0, 0),
    inProgress: count(4, 20_000_000),
    completed: count(5, 60_000_000),
    cancelled: count(0, 0),
  },
} as unknown as CasesDashboardPeriodKpi;

describe("buildGarageCasesTabStats", () => {
  it("lấy số tháng và số giai đoạn từ KPI", () => {
    expect(buildGarageCasesTabStats(period)).toEqual({
      monthVehicles: 12,
      monthRevenue: 80_000_000,
      monthCases: 15,
      monthOutstanding: 5_000_000,
      intakeVehicles: 3,
      inProgressVehicles: 4,
      inProgressAmount: 20_000_000,
    });
  });

  it("chưa có KPI thì không có số", () => {
    expect(buildGarageCasesTabStats(undefined)).toBeUndefined();
  });
});
