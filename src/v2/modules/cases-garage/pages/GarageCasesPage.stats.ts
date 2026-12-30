import type { V2StatsResponse } from "@/v2/shared/types";

/** Số liệu trên chip tab Hoạt động garage; số tiền là KPI Dashboard của tháng, mọi chi nhánh. */
export interface GarageCasesTabStats {
  monthVehicles: number;
  monthRevenue: number;
  monthOutstanding: number;
  inProgressAmount: number;
  /** Số đếm đúng dữ liệu của từng tab; thiếu khi API chưa trả. */
  tabCounts?: { receptions: number; cases: number; workshop: number };
}

/** Đổi khung stats chung sang số liệu chip; chưa có dữ liệu thì trả undefined để chip không hiện số. */
export function buildGarageCasesTabStats(
  stats: V2StatsResponse | undefined,
): GarageCasesTabStats | undefined {
  if (!stats) return undefined;
  const { groups, metrics } = stats;
  const counts = groups.tabCounts;
  return {
    monthVehicles: metrics.totalVehicles ?? 0,
    monthRevenue: metrics.revenue ?? 0,
    monthOutstanding: metrics.outstandingAmount ?? 0,
    inProgressAmount: groups.stageAmount?.inProgress ?? 0,
    tabCounts: counts && {
      receptions: counts.receptions ?? 0,
      cases: counts.cases ?? 0,
      workshop: counts.workshop ?? 0,
    },
  };
}
