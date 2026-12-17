import type { V2ComboSeries } from "@/v2/shared/components/organisms/v2-chart";
import type { CasesDashboardFunnelBucket } from "../domain/casesDashboard.type";

export const CLASS_CHART_COLORS = ["#10b981", "#f59e0b", "#8b5cf6", "#0d9488"];
export const STAGE_CHART_COLORS = ["#8b5cf6", "#f59e0b", "#10b981", "#e11d48"];

export function buildFunnelComboSeries(
  months: string[],
  byMonth: Record<string, CasesDashboardFunnelBucket>,
  isAmount: boolean,
  t: (key: string, fallback: string) => string,
): V2ComboSeries[] {
  const pick = (
    b: CasesDashboardFunnelBucket,
    k: "quotation" | "inProgress" | "completed",
  ) => (isAmount ? (b.stages[k]?.amount ?? 0) : (b.stages[k]?.vehicles ?? 0));

  return [
    {
      key: "completed",
      label: t("v2.garageCasesDashboard.stage.completed", "Hoàn thành"),
      type: "bar",
      color: "#10b981",
      data: months.map((m) => pick(byMonth[m], "completed")),
    },
    {
      key: "inProgress",
      label: t("v2.garageCasesDashboard.stage.inProgress", "Đang làm"),
      type: "bar",
      color: "#f59e0b",
      data: months.map((m) => pick(byMonth[m], "inProgress")),
    },
    {
      key: "quotation",
      label: t("v2.garageCasesDashboard.stage.quotation", "Báo giá"),
      type: "bar",
      color: "#8b5cf6",
      data: months.map((m) => pick(byMonth[m], "quotation")),
    },
    {
      key: "completionRate",
      label: t("v2.casesDashboardGarage.completionRate", "% Hoàn tất"),
      type: "line",
      color: "#0d9488",
      secondaryAxis: true,
      data: months.map((m) => byMonth[m]?.stages.completed?.rate ?? 0),
    },
  ];
}
