import { describe, expect, it } from "vitest";
import { buildGarageCasesTabStats } from "./GarageCasesPage.stats";

describe("buildGarageCasesTabStats", () => {
  it("lấy số tháng và số giai đoạn từ khung stats chung", () => {
    expect(
      buildGarageCasesTabStats({
        total: 15,
        groups: {
          stageVehicles: { intake: 3, inProgress: 4 },
          stageAmount: { inProgress: 20_000_000 },
        },
        metrics: {
          totalVehicles: 12,
          revenue: 80_000_000,
          outstandingAmount: 5_000_000,
        },
      }),
    ).toEqual({
      monthVehicles: 12,
      monthRevenue: 80_000_000,
      monthCases: 15,
      monthOutstanding: 5_000_000,
      intakeVehicles: 3,
      inProgressVehicles: 4,
      inProgressAmount: 20_000_000,
    });
  });

  it("chưa có dữ liệu thì không có số", () => {
    expect(buildGarageCasesTabStats(undefined)).toBeUndefined();
  });
});
