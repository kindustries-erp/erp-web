import type { V2StatsResponse } from "@/v2/shared/types";

/** Số liệu tháng và giai đoạn hiển thị trên chip tab Hoạt động garage. */
export interface GarageCasesTabStats {
  monthVehicles: number;
  monthRevenue: number;
  monthCases: number;
  monthOutstanding: number;
  intakeVehicles: number;
  inProgressVehicles: number;
  inProgressAmount: number;
}

/** Đổi khung stats chung sang số liệu chip; chưa có dữ liệu thì trả undefined để chip không hiện số. */
export function buildGarageCasesTabStats(
  stats: V2StatsResponse | undefined,
): GarageCasesTabStats | undefined {
  if (!stats) return undefined;
  const { total, groups, metrics } = stats;
  return {
    monthVehicles: metrics.totalVehicles ?? 0,
    monthRevenue: metrics.revenue ?? 0,
    monthCases: total ?? 0,
    monthOutstanding: metrics.outstandingAmount ?? 0,
    intakeVehicles: groups.stageVehicles?.intake ?? 0,
    inProgressVehicles: groups.stageVehicles?.inProgress ?? 0,
    inProgressAmount: groups.stageAmount?.inProgress ?? 0,
  };
}
