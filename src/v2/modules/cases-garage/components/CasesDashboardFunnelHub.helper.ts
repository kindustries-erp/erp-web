import type {
  CasesDashboardClass,
  CasesDashboardFunnel as FunnelDto,
  CasesDashboardFunnelBucket,
} from "../domain/casesDashboard.type";
import {
  CASES_DASHBOARD_CLASSES,
  CASES_DASHBOARD_FUNNEL_STAGES,
} from "../domain/casesDashboard.type";

export function buildFunnelMonthOptions(months: string[], allLabel: string) {
  return [
    { value: "ALL", label: allLabel },
    ...months.map((m) => ({
      value: m,
      label: `Tháng ${m.slice(5)}/${m.slice(0, 4)}`,
    })),
  ];
}

export function buildFunnelDonutSlices(
  funnel: FunnelDto,
  activeBucket: CasesDashboardFunnelBucket,
  mode: "vehicles" | "amount",
  t: (key: string, fallback: string) => string,
) {
  const classSlices = CASES_DASHBOARD_CLASSES.map(
    (key: CasesDashboardClass) => ({
      label: t(`v2.garageCasesDashboard.classification.${key}`, key),
      value:
        mode === "amount"
          ? (funnel.byClassification[key]?.totalAmount ?? 0)
          : (funnel.byClassification[key]?.totalVehicles ?? 0),
    }),
  );

  const stageSlices = CASES_DASHBOARD_FUNNEL_STAGES.map((key) => ({
    label: t(`v2.garageCasesDashboard.stage.${key}`, key),
    value:
      mode === "amount"
        ? (activeBucket.stages[key]?.amount ?? 0)
        : (activeBucket.stages[key]?.vehicles ?? 0),
  }));

  return { classSlices, stageSlices };
}
