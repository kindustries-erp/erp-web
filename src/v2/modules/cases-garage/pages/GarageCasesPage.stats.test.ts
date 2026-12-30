import { describe, expect, it } from "vitest";
import { buildGarageCasesTabStats } from "./GarageCasesPage.stats";

describe("buildGarageCasesTabStats", () => {
  it("lấy số tháng và số giai đoạn từ khung stats chung", () => {
    expect(
      buildGarageCasesTabStats({
        total: 15,
        groups: {
          tabCounts: { receptions: 0, cases: 70, workshop: 9 },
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
      monthOutstanding: 5_000_000,
      inProgressAmount: 20_000_000,
      tabCounts: { receptions: 0, cases: 70, workshop: 9 },
    });
  });

  it("API chưa trả số theo tab thì để trống, không lấy số Dashboard thay", () => {
    const stats = buildGarageCasesTabStats({
      total: 15,
      groups: { stageVehicles: { intake: 3 } },
      metrics: {},
    });
    expect(stats?.tabCounts).toBeUndefined();
  });

  it("chưa có dữ liệu thì không có số", () => {
    expect(buildGarageCasesTabStats(undefined)).toBeUndefined();
  });
});
