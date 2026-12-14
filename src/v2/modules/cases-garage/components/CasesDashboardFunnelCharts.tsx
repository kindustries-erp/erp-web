import { V2Stack, V2Text } from "@/v2/shared/components/atoms";
import {
  V2ComboChart,
  V2DonutChart,
  type V2ComboSeries,
} from "@/v2/shared/components/organisms/v2-chart";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatCompactCurrency } from "@/v2/shared/utils/formatCompactCurrency";
import { formatNumber } from "@/v2/shared/utils/v2TableFormat";
import type { CasesDashboardFunnelBucket } from "../domain/casesDashboard.type";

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
}

/** Grid 12 cột chuẩn V2: V2ComboChart Tiến Trình & Tỷ Lệ Hoàn Tất (6 cột) + 2 V2DonutChart (3+3 cột). */
export function CasesDashboardFunnelCharts({
  byMonth,
  classifications,
  stages,
  mode,
  onMonthSelect,
}: CasesDashboardFunnelChartsProps) {
  const { t } = useV2Translation();
  const months = Object.keys(byMonth).sort().slice(-6);
  const labels = months.map((m) => `${m.slice(5)}/${m.slice(2, 4)}`);
  const isAmount = mode === "amount";
  const fmt = (v: number) =>
    isAmount ? formatCompactCurrency(v) : `${formatNumber(v)} xe`;
  const pick = (
    b: CasesDashboardFunnelBucket,
    k: "quotation" | "inProgress" | "completed",
  ) => (isAmount ? (b.stages[k]?.amount ?? 0) : (b.stages[k]?.vehicles ?? 0));

  const comboSeries: V2ComboSeries[] = [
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

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-12">
      <V2Stack
        gap="xs"
        className="rounded-xl border border-border/60 bg-surface-muted/20 p-3.5 md:col-span-2 lg:col-span-6"
      >
        <V2Text variant="label" weight="semibold">
          {t(
            "v2.casesDashboardGarage.timelineTitle",
            "Tiến Trình & Tỷ Lệ Hoàn Tất",
          )}
        </V2Text>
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
      </V2Stack>

      <V2Stack
        gap="xs"
        className="rounded-xl border border-border/60 bg-surface-muted/20 p-3.5 lg:col-span-3"
      >
        <V2Text variant="label" weight="semibold">
          {t("v2.casesDashboardGarage.classBreakdown", "Cơ cấu phân loại")}
        </V2Text>
        <V2DonutChart
          labels={classifications.map((c) => c.label)}
          values={classifications.map((c) => c.value)}
          formatValue={fmt}
          ariaLabel={t(
            "v2.casesDashboardGarage.classBreakdown",
            "Cơ cấu phân loại",
          )}
          height={210}
        />
      </V2Stack>

      <V2Stack
        gap="xs"
        className="rounded-xl border border-border/60 bg-surface-muted/20 p-3.5 lg:col-span-3"
      >
        <V2Text variant="label" weight="semibold">
          {t("v2.casesDashboardGarage.stageBreakdown", "Cơ cấu trạng thái")}
        </V2Text>
        <V2DonutChart
          labels={stages.map((s) => s.label)}
          values={stages.map((s) => s.value)}
          formatValue={fmt}
          ariaLabel={t(
            "v2.casesDashboardGarage.stageBreakdown",
            "Cơ cấu trạng thái",
          )}
          height={210}
        />
      </V2Stack>
    </div>
  );
}
