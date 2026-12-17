import { FileSpreadsheet } from "lucide-react";
import {
  V2ComboChart,
  V2OverviewCard,
  V2OverviewSectionHeader,
  type V2ComboSeries,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatCompactCurrency } from "@/v2/shared/utils/formatCompactCurrency";
import type { CasesDashboardPnlMonth } from "../domain/casesDashboard.type";

export interface CasesDashboardPnlChartCardProps {
  pnlMonths: CasesDashboardPnlMonth[];
}

/** Section Báo cáo Doanh thu · Chi phí · Lợi nhuận gộp 12 tháng dùng V2ComboChart chuẩn V2. */
export function CasesDashboardPnlChartCard({
  pnlMonths,
}: CasesDashboardPnlChartCardProps) {
  const { t } = useV2Translation();
  if (pnlMonths.length === 0) return null;

  const labels = pnlMonths.map(
    (m) => `T${String(m.month).padStart(2, "0")}/${String(m.year).slice(-2)}`,
  );
  const series: V2ComboSeries[] = [
    {
      key: "revenue",
      label: t("v2.casesDashboardGarage.pnl.revenue", "Doanh thu"),
      type: "bar",
      color: "#059669",
      data: pnlMonths.map((m) => m.revenue),
    },
    {
      key: "cost",
      label: t("v2.casesDashboardGarage.pnl.cost", "Chi phí"),
      type: "bar",
      color: "#ea580c",
      data: pnlMonths.map((m) => m.cogs + m.opexTotal),
    },
    {
      key: "profit",
      label: t("v2.casesDashboardGarage.pnl.profit", "Lợi nhuận gộp"),
      type: "bar",
      color: "#0d9488",
      data: pnlMonths.map((m) => m.grossProfit),
    },
    {
      key: "margin",
      label: t("v2.casesDashboardGarage.pnl.margin", "% Lợi nhuận gộp"),
      type: "line",
      color: "#8b5cf6",
      secondaryAxis: true,
      data: pnlMonths.map((m) =>
        m.revenue > 0 ? Math.round((m.grossProfit / m.revenue) * 100) : 0,
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-4" data-testid="cases-dashboard-pnl">
      <V2OverviewSectionHeader
        icon={<FileSpreadsheet className="h-3.5 w-3.5" />}
        title={t(
          "v2.casesDashboardGarage.pnl.title",
          "Báo cáo Doanh thu · Chi phí · Lợi nhuận",
        )}
        description={t(
          "v2.casesDashboardGarage.pnl.desc",
          "Xu hướng 12 tháng gần nhất (Doanh thu, Chi phí, Lợi nhuận gộp)",
        )}
      />
      <V2OverviewCard padding="lg">
        <V2ComboChart
          labels={labels}
          series={series}
          formatValue={(v) => formatCompactCurrency(v)}
          secondaryFormatValue={(v) => `${v}%`}
          ariaLabel={t(
            "v2.casesDashboardGarage.pnl.title",
            "Báo cáo Doanh thu · Chi phí · Lợi nhuận",
          )}
          height={260}
        />
      </V2OverviewCard>
    </div>
  );
}
