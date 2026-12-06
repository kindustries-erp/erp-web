import type { CasesDashboardPeriodKpi } from "../domain/casesDashboard.type";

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

/** Lấy số liệu từ KPI tháng; chưa có dữ liệu thì trả undefined để chip không hiện số. */
export function buildGarageCasesTabStats(
  period: CasesDashboardPeriodKpi | undefined,
): GarageCasesTabStats | undefined {
  if (!period) return undefined;
  return {
    monthVehicles: period.totalVehicles,
    monthRevenue: period.revenue,
    monthCases: period.totalCases,
    monthOutstanding: period.outstandingAmount,
    intakeVehicles: period.stages.intake.vehicles,
    inProgressVehicles: period.stages.inProgress.vehicles,
    inProgressAmount: period.stages.inProgress.amount,
  };
}
