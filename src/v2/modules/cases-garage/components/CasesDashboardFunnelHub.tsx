import * as React from "react";
import { BarChart3, Inbox, TrendingUp } from "lucide-react";
import { CasesDashboardClassificationTable } from "@/v2/core/cases-garage";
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
import { toClassRows } from "../domain/casesDashboard.view";
import { CasesDashboardFunnelCharts } from "./CasesDashboardFunnelCharts";
import {
  buildFunnelDonutSlices,
  buildFunnelMonthOptions,
} from "./CasesDashboardFunnelHub.helper";
import { CasesDashboardFunnelStageCards } from "./CasesDashboardFunnelStageCards";

export interface CasesDashboardFunnelHubProps {
  funnel: FunnelDto;
  projectedToday?: CasesDashboardProjected;
  projectedMonth?: CasesDashboardProjected;
  selectedMonth: string;
  onMonthChange: (month: string) => void;
  onStageClick: (stage: CasesDashboardFunnelStage) => void;
  onIntakeClick?: () => void;
  onClassificationClick: (classification: CasesDashboardClass) => void;
}

/** Section 3 chuẩn V2 giống V1 GarageConversionFunnelCard: Header + Card 1 (5 phễu + 2 dự thu + bảng V2StandardTable) + Card 2 (3 V2OverviewCard chart). */
export function CasesDashboardFunnelHub({
  funnel,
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
  const allLabel = t("v2.casesDashboardGarage.allMonths", "Tất cả các tháng");
  const monthOptions = React.useMemo(
    () => buildFunnelMonthOptions(months, allLabel),
    [months, allLabel],
  );
  const activeBucket =
    selectedMonth !== "ALL" && funnel.byMonth?.[selectedMonth]
      ? funnel.byMonth[selectedMonth]
      : funnel.overall;
  const { classSlices, stageSlices } = buildFunnelDonutSlices(
    funnel,
    activeBucket,
    mode,
    t,
  );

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

      <V2OverviewCard padding="lg" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <V2Text
            as="span"
            variant="caption"
            weight="bold"
            className="flex items-center gap-1.5 uppercase tracking-wider"
          >
            <Inbox className="h-3.5 w-3.5 text-primary" />
            {t(
              "v2.casesDashboardGarage.stageOverviewTitle",
              "Tổng Quan Các Giai Đoạn Phễu Tiếp Nhận",
            )}
          </V2Text>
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

        <CasesDashboardClassificationTable
          rows={toClassRows(funnel)}
          onRowClick={onClassificationClick}
        />
      </V2OverviewCard>

      <V2OverviewCard padding="lg" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <V2Text
              as="span"
              variant="caption"
              weight="bold"
              className="flex items-center gap-1.5 uppercase tracking-wider"
            >
              <BarChart3 className="h-3.5 w-3.5 text-primary" />
              {t(
                "v2.casesDashboardGarage.chartsTitle",
                "Phân Tích Xu Hướng & Cơ Cấu Chuyển Đổi",
              )}
            </V2Text>
            <V2Text variant="caption" color="muted">
              •{" "}
              {selectedMonth === "ALL"
                ? t("v2.casesDashboardGarage.allSixMonths", "Toàn bộ 6 tháng")
                : `Tháng ${selectedMonth.slice(5)}/${selectedMonth.slice(0, 4)}`}
            </V2Text>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <V2Text
              as="span"
              variant="caption"
              className={
                mode === "amount"
                  ? "font-semibold text-primary"
                  : "text-muted-foreground"
              }
            >
              {t("v2.casesDashboardGarage.byAmount", "Giá trị (VND)")}
            </V2Text>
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
            <V2Text
              as="span"
              variant="caption"
              className={
                mode === "vehicles"
                  ? "font-semibold text-primary"
                  : "text-muted-foreground"
              }
            >
              {t("v2.casesDashboardGarage.byVehicles", "Số lượng (Xe)")}
            </V2Text>
          </div>
        </div>

        <CasesDashboardFunnelCharts
          byMonth={funnel.byMonth ?? {}}
          classifications={classSlices}
          stages={stageSlices}
          mode={mode}
          onMonthSelect={onMonthChange}
          onClassificationSelect={(idx) => {
            const key = CASES_DASHBOARD_CLASSES[idx];
            if (key) onClassificationClick(key);
          }}
          onStageSelect={(idx) => {
            const key = CASES_DASHBOARD_FUNNEL_STAGES[idx];
            if (key) onStageClick(key);
          }}
        />
      </V2OverviewCard>
    </div>
  );
}
