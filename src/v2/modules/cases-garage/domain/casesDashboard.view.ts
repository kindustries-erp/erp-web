import type {
  CasesDashboardClassRowView,
  CasesDashboardFunnelRowView,
  CasesDashboardKpiView,
  DashboardStageKey,
  PeriodKpiCardProps,
  ProjectedClassificationItem,
} from "@/v2/core/cases-garage";
import {
  CASES_DASHBOARD_CLASSES,
  CASES_DASHBOARD_FUNNEL_STAGES,
  type CasesDashboardFunnel,
  type CasesDashboardFunnelBucket,
  type CasesDashboardPeriodKpi,
  type CasesDashboardProjected,
  type CasesDashboardVehicleItem,
} from "./casesDashboard.type";

const KPI_STAGE_ORDER: DashboardStageKey[] = [
  "intake",
  "quotation",
  "inProgress",
  "completed",
];

/** Chuyển `CasesDashboardPeriodKpi` sang props đầy đủ cho thẻ KPI kỳ V2. */
export function toPeriodKpiCardProps(
  kpi: CasesDashboardPeriodKpi,
): Omit<
  PeriodKpiCardProps,
  "title" | "onCardClick" | "onStageClick" | "testId"
> {
  return {
    vehicles: kpi.totalVehicles ?? 0,
    cases: kpi.totalCases ?? 0,
    totalAmountWithTax: kpi.totalAmountWithTax ?? 0,
    revenue: kpi.revenue ?? 0,
    profit: kpi.profit ?? 0,
    paidAmount: kpi.paidAmount ?? 0,
    outstandingAmount: kpi.outstandingAmount ?? 0,
    collectionRate: kpi.collectionRate ?? 0,
    stages: KPI_STAGE_ORDER.map((key) => ({
      key,
      vehicles: kpi.stages?.[key]?.vehicles ?? 0,
      amount: kpi.stages?.[key]?.amount ?? 0,
    })),
    classifications: CASES_DASHBOARD_CLASSES.map((key) => ({
      key,
      vehicles: kpi.classifications?.[key]?.vehicles ?? 0,
    })),
  };
}

/** Chuyển `CasesDashboardProjected` sang danh sách phân loại cho thẻ Dự thu. */
export function toProjectedClassifications(
  projected: CasesDashboardProjected,
): ProjectedClassificationItem[] {
  return CASES_DASHBOARD_CLASSES.map((key) => ({
    key,
    vehicles: projected.classifications?.[key]?.vehicles ?? 0,
    amount: projected.classifications?.[key]?.amount ?? 0,
  }));
}

/** Chuyển danh sách tháng từ `funnel.byMonth` (mới nhất trước) sang chuỗi điểm xu hướng. */
export function toMonthlyTrendPoints(
  byMonth: Record<string, CasesDashboardFunnelBucket>,
) {
  return Object.keys(byMonth)
    .sort()
    .map((month) => ({
      month,
      vehicles: byMonth[month]?.totalVehicles ?? 0,
      amount: byMonth[month]?.totalAmount ?? 0,
    }));
}

/** KPI kỳ (có số lệnh và tiền đã thu theo lệnh hoàn thành). */
export function toKpiView(kpi: CasesDashboardPeriodKpi): CasesDashboardKpiView {
  return {
    vehicles: kpi.totalVehicles,
    cases: kpi.totalCases,
    amount: kpi.totalAmountWithTax,
  };
}

/** Dự thu: API không trả số lệnh nên bỏ trống `cases`. */
export function toProjectedKpiView(
  projected: CasesDashboardProjected,
): CasesDashboardKpiView {
  return { vehicles: projected.totalVehicles, amount: projected.totalAmount };
}

/** Các dòng phễu theo thứ tự cố định; bỏ qua giai đoạn không có trong bucket. */
export function toFunnelRows(
  bucket: CasesDashboardFunnelBucket,
): CasesDashboardFunnelRowView[] {
  return CASES_DASHBOARD_FUNNEL_STAGES.map((key) => {
    const stage = bucket.stages[key];
    return {
      key,
      vehicles: stage.vehicles,
      amount: stage.amount,
      rate: stage.rate,
    };
  });
}

/** Bảng phân loại toàn kỳ, lấy từ tổng distinct và các giai đoạn của từng phân loại. */
export function toClassRows(
  funnel: CasesDashboardFunnel,
): CasesDashboardClassRowView[] {
  return CASES_DASHBOARD_CLASSES.map((key) => {
    const bucket = funnel.byClassification[key];
    const q = bucket?.stages?.quotation;
    const ip = bucket?.stages?.inProgress;
    const cp = bucket?.stages?.completed;
    const ca = bucket?.stages?.cancelled;
    return {
      key,
      vehicles: bucket?.totalVehicles ?? 0,
      cases: bucket?.totalCases ?? 0,
      amount: bucket?.totalAmount ?? 0,
      quotation: q ? { vehicles: q.vehicles, amount: q.amount } : undefined,
      inProgress: ip ? { vehicles: ip.vehicles, amount: ip.amount } : undefined,
      completed: cp ? { vehicles: cp.vehicles, amount: cp.amount } : undefined,
      cancelled: ca ? { vehicles: ca.vehicles, amount: ca.amount } : undefined,
      conversionRate: cp?.rate ?? 0,
    };
  });
}

/** Một dòng danh sách xe (drill-down): một xe, kèm số lệnh và các số phiếu. */
export interface CasesDashboardVehicleRowView {
  key: string;
  primaryCaseId: string | null;
  licensePlate: string;
  customerName: string;
  voucherCustomerName: string | null;
  caseCount: number;
  caseCodes: string;
  amount: number;
}

/** Mỗi xe một dòng; biển hoặc khách trống hiện "—", các số phiếu nối bằng dấu phẩy. */
export function toVehicleRows(
  items: CasesDashboardVehicleItem[],
): CasesDashboardVehicleRowView[] {
  return items.map((v) => ({
    key: v.vehicleKey,
    primaryCaseId: v.cases?.[0]?.id ?? null,
    licensePlate: v.licensePlate || "—",
    customerName: v.customerName || "—",
    voucherCustomerName: v.voucherCustomerName ?? null,
    caseCount: v.caseCount,
    caseCodes: v.caseCodes.join(", "),
    amount: v.amount,
  }));
}
