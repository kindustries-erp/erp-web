import * as React from "react";
import { BarChart3, Inbox, TrendingUp } from "lucide-react";
import {
  CasesDashboardClassificationTable,
  CasesDashboardProjectedCard,
} from "@/v2/core/cases-garage";
import { V2Switch, V2Text } from "@/v2/shared/components/atoms";
import {
  V2Combobox,
  V2OverviewCard,
  V2OverviewSectionHeader,
} from "@/v2/shared/components/molecules";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  CASES_DASHBOARD_CLASSES,
  CASES_DASHBOARD_FUNNEL_STAGES,
  type CasesDashboardClass,
  type CasesDashboardFunnel as FunnelDto,
  type CasesDashboardFunnelStage,
  type CasesDashboardProjected,
} from "../domain/casesDashboard.type";
import {
  toClassRows,
  toProjectedClassifications,
} from "../domain/casesDashboard.view";
import { CasesDashboardFunnelCharts } from "./CasesDashboardFunnelCharts";
import { CasesDashboardFunnelStageCards } from "./CasesDashboardFunnelStageCards";

export interface CasesDashboardFunnelHubProps {
  funnel: FunnelDto;
  projectedToday: CasesDashboardProjected;
  projectedMonth: CasesDashboardProjected;
  selectedMonth: string;
  onMonthChange: (month: string) => void;
  onStageClick: (stage: CasesDashboardFunnelStage) => void;
  onIntakeClick?: () => void;
  onClassificationClick: (classification: CasesDashboardClass) => void;
}

/** Section 3 chuẩn V2 giống V1 GarageConversionFunnelCard: Header + Card 1 (5 phễu + 2 dự thu + bảng 8 cột) + Card 2 (V2ComboChart + 2 V2DonutChart). */
export function CasesDashboardFunnelHub({
  funnel,
  projectedToday,
  projectedMonth,
  selectedMonth,
  onMonthChange,
  onStageClick,
  onIntakeClick,
  onClassificationClick,
}: CasesDashboardFunnelHubProps) {
  const { t } = useV2Translation();
  const [mode, setMode] = React.useState<"vehicles" | "amount">("vehicles");
  const months = React.useMemo(
    () =>
      Object.keys(funnel.byMonth ?? {})
        .sort()
        .reverse(),
    [funnel.byMonth],
  );
  const monthOptions = React.useMemo(
    () => [
      {
        value: "ALL",
        label: t("v2.casesDashboardGarage.allMonths", "Tất cả các tháng"),
      },
      ...months.map((m) => ({
        value: m,
        label: `Tháng ${m.slice(5)}/${m.slice(0, 4)}`,
      })),
    ],
    [months, t],
  );

  const activeBucket =
    selectedMonth !== "ALL" && funnel.byMonth?.[selectedMonth]
      ? funnel.byMonth[selectedMonth]
      : funnel.overall;

  const classSlices = CASES_DASHBOARD_CLASSES.map((key) => ({
    label: t(`v2.garageCasesDashboard.classification.${key}`, key),
    value:
      mode === "amount"
        ? (funnel.byClassification[key]?.totalAmount ?? 0)
        : (funnel.byClassification[key]?.totalVehicles ?? 0),
  }));

  const stageSlices = CASES_DASHBOARD_FUNNEL_STAGES.map((key) => ({
    label: t(`v2.garageCasesDashboard.stage.${key}`, key),
    value:
      mode === "amount"
        ? (activeBucket.stages[key]?.amount ?? 0)
        : (activeBucket.stages[key]?.vehicles ?? 0),
  }));

  return (
    <div className="flex flex-col gap-4">
      <V2OverviewSectionHeader
        icon={<TrendingUp className="h-3.5 w-3.5" />}
        title={t(
          "v2.casesDashboardGarage.funnelTitle",
          "Pipeline Dự Thu & Phễu Chuyển Đổi Dịch Vụ",
        )}
        description={t(
          "v2.casesDashboardGarage.funnelDesc",
          "Theo dõi luồng chuyển đổi từ Tiếp nhận đến Nghiệm thu doanh thu & Dự thu",
        )}
        rightSlot={
          months.length > 0 ? (
            <div className="w-[180px]">
              <V2Combobox
                options={monthOptions}
                value={selectedMonth}
                onValueChange={(val) => onMonthChange(val || "ALL")}
                searchable={false}
                placeholder={t(
                  "v2.casesDashboardGarage.monthFilter",
                  "Chọn tháng...",
                )}
              />
            </div>
          ) : undefined
        }
      />

      {/* CARD 1: 5 Cards Phễu + 2 Cards Dự Thu + Bảng Chi Tiết 8 cột */}
      <V2OverviewCard padding="lg" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-foreground">
            <Inbox className="h-3.5 w-3.5 text-primary" />
            {t(
              "v2.casesDashboardGarage.stageOverviewTitle",
              "Tổng Quan Các Giai Đoạn Phễu Tiếp Nhận",
            )}
          </span>
          <V2Text variant="caption" color="muted">
            {t(
              "v2.casesDashboardGarage.subtitle",
              "Số xe đếm theo biển số; số lệnh và tiền cộng theo lệnh.",
            )}
          </V2Text>
        </div>

        <CasesDashboardFunnelStageCards
          bucket={activeBucket}
          onStageClick={onStageClick}
          onIntakeClick={onIntakeClick}
        />

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <CasesDashboardProjectedCard
            title={t(
              "v2.casesDashboardGarage.projectedToday",
              "Dự thu hôm nay",
            )}
            vehicles={projectedToday.totalVehicles}
            amount={projectedToday.totalAmount}
            classifications={toProjectedClassifications(projectedToday)}
            onClassificationClick={(c) =>
              onClassificationClick(c as CasesDashboardClass)
            }
            testId="projected-today"
          />
          <CasesDashboardProjectedCard
            title={t(
              "v2.casesDashboardGarage.projectedMonth",
              "Dự thu cả tháng",
            )}
            vehicles={projectedMonth.totalVehicles}
            amount={projectedMonth.totalAmount}
            classifications={toProjectedClassifications(projectedMonth)}
            onClassificationClick={(c) =>
              onClassificationClick(c as CasesDashboardClass)
            }
            testId="projected-month"
          />
        </div>

        <CasesDashboardClassificationTable
          rows={toClassRows(funnel)}
          onRowClick={onClassificationClick}
        />
      </V2OverviewCard>

      {/* CARD 2: Phân Tích Xu Hướng & Cơ Cấu Chuyển Đổi */}
      <V2OverviewCard padding="lg" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-foreground">
            <BarChart3 className="h-3.5 w-3.5 text-primary" />
            {t(
              "v2.casesDashboardGarage.chartsTitle",
              "Phân Tích Xu Hướng & Cơ Cấu Chuyển Đổi",
            )}
          </span>
          <div className="flex items-center gap-2 text-xs">
            <span
              className={
                mode === "amount"
                  ? "font-semibold text-primary"
                  : "text-muted-foreground"
              }
            >
              {t("v2.casesDashboardGarage.byAmount", "Giá trị (VND)")}
            </span>
            <V2Switch
              checked={mode === "vehicles"}
              onCheckedChange={(checked) =>
                setMode(checked ? "vehicles" : "amount")
              }
              aria-label={t(
                "v2.casesDashboardGarage.switchMode",
                "Chuyển đổi Giá trị hoặc Số lượng",
              )}
            />
            <span
              className={
                mode === "vehicles"
                  ? "font-semibold text-primary"
                  : "text-muted-foreground"
              }
            >
              {t("v2.casesDashboardGarage.byVehicles", "Số lượng (Xe)")}
            </span>
          </div>
        </div>

        <CasesDashboardFunnelCharts
          byMonth={funnel.byMonth ?? {}}
          classifications={classSlices}
          stages={stageSlices}
          mode={mode}
          onMonthSelect={onMonthChange}
        />
      </V2OverviewCard>
    </div>
  );
}
