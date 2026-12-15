import { V2Text } from "@/v2/shared/components/atoms";
import { V2OverviewCard } from "@/v2/shared/components/molecules";
import {
  V2ComboChart,
  V2DonutChart,
} from "@/v2/shared/components/organisms/v2-chart";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatCompactCurrency } from "@/v2/shared/utils/formatCompactCurrency";
import { formatNumber } from "@/v2/shared/utils/v2TableFormat";
import type { CasesDashboardFunnelBucket } from "../domain/casesDashboard.type";
import {
  buildFunnelComboSeries,
  CLASS_CHART_COLORS,
  STAGE_CHART_COLORS,
} from "./CasesDashboardFunnelCharts.helper";

export interface DonutSliceItem {
  label: string;
  value: number;
}

export interface CasesDashboardFunnelChartsProps {
  byMonth: Record<string, CasesDashboardFunnelBucket>;
  classifications: DonutSliceItem[];
  stages: DonutSliceItem[];
  mode: "vehicles" | "amount";
  onMonthSelect?: (month: string) => void;
  onClassificationSelect?: (index: number) => void;
  onStageSelect?: (index: number) => void;
}

/** Grid 12 cột chuẩn V2: 3 V2OverviewCard (V2ComboChart 6 cột + 2 V2DonutChart 3+3 cột). */
export function CasesDashboardFunnelCharts({
  byMonth,
  classifications,
  stages,
  mode,
  onMonthSelect,
  onClassificationSelect,
  onStageSelect,
}: CasesDashboardFunnelChartsProps) {
  const { t } = useV2Translation();
  const months = Object.keys(byMonth).sort().slice(-6);
  const labels = months.map((m) => `${m.slice(5)}/${m.slice(2, 4)}`);
  const isAmount = mode === "amount";
  const unit = t("v2.garageCasesDashboard.kpi.vehiclesUnit", "xe");
  const fmt = (v: number) =>
    isAmount ? formatCompactCurrency(v) : `${formatNumber(v)} ${unit}`;
  const comboSeries = buildFunnelComboSeries(months, byMonth, isAmount, t);

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-12">
      <V2OverviewCard
        as="div"
        padding="md"
        className="flex flex-col gap-2 md:col-span-2 lg:col-span-6"
      >
        <div className="flex flex-col gap-0.5">
          <V2Text variant="label" weight="semibold">
            {t(
              "v2.casesDashboardGarage.timelineTitle",
              "Tiến Trình & Tỷ Lệ Hoàn Tất",
            )}
          </V2Text>
          <V2Text variant="caption" color="muted">
            {t(
              "v2.casesDashboardGarage.timelineSubtitle",
              "Phân bổ các trạng thái và đường % hoàn tất theo từng tháng (Nhấp vào cột để lọc chi tiết)",
            )}
          </V2Text>
        </div>
        <V2ComboChart
          labels={labels}
          series={comboSeries}
          stacked
          formatValue={fmt}
          secondaryFormatValue={(v) => `${v}%`}
          ariaLabel={t(
            "v2.casesDashboardGarage.timelineTitle",
            "Tiến Trình & Tỷ Lệ Hoàn Tất",
          )}
          height={230}
          onBarClick={(idx) => {
            if (months[idx]) onMonthSelect?.(months[idx]);
          }}
        />
      </V2OverviewCard>

      <V2OverviewCard
        as="div"
        padding="md"
        className="flex flex-col gap-2 lg:col-span-3"
      >
        <div className="flex flex-col gap-0.5">
          <V2Text variant="label" weight="semibold">
            {t(
              "v2.casesDashboardGarage.classBreakdown",
              "Cơ Cấu Nghiệp Vụ (ERP)",
            )}
          </V2Text>
          <V2Text variant="caption" color="muted">
            {t(
              "v2.casesDashboardGarage.classBreakdownSub",
              "4 nhóm ERP theo giá trị / số xe",
            )}
          </V2Text>
        </div>
        <V2DonutChart
          labels={classifications.map((c) => c.label)}
          values={classifications.map((c) => c.value)}
          colors={CLASS_CHART_COLORS}
          showLegendValues
          onSliceClick={onClassificationSelect}
          formatValue={fmt}
          ariaLabel={t(
            "v2.casesDashboardGarage.classBreakdown",
            "Cơ Cấu Nghiệp Vụ (ERP)",
          )}
          height={210}
        />
      </V2OverviewCard>

      <V2OverviewCard
        as="div"
        padding="md"
        className="flex flex-col gap-2 lg:col-span-3"
      >
        <div className="flex flex-col gap-0.5">
          <V2Text variant="label" weight="semibold">
            {t(
              "v2.casesDashboardGarage.stageBreakdown",
              "Phân Bổ Trạng Thái Phiếu DV",
            )}
          </V2Text>
          <V2Text variant="caption" color="muted">
            {t(
              "v2.casesDashboardGarage.stageBreakdownSub",
              "Tỷ lệ trạng thái phiếu tiếp nhận & xử lý",
            )}
          </V2Text>
        </div>
        <V2DonutChart
          labels={stages.map((s) => s.label)}
          values={stages.map((s) => s.value)}
          colors={STAGE_CHART_COLORS}
          showLegendValues
          onSliceClick={onStageSelect}
          formatValue={fmt}
          ariaLabel={t(
            "v2.casesDashboardGarage.stageBreakdown",
            "Phân Bổ Trạng Thái Phiếu DV",
          )}
          height={210}
        />
      </V2OverviewCard>
    </div>
  );
}
