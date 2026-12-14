import { V2Stack, V2Text } from "@/v2/shared/components/atoms";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { CasesDashboardPeriodKpiCard } from "@/v2/core/cases-garage";
import { useGarageCaseOpenParam } from "../hooks/useGarageCaseOpenParam";
import { useCasesDashboardGarage } from "../hooks/useCasesDashboardGarage";
import { toPeriodKpiCardProps } from "../domain/casesDashboard.view";
import { CasesDashboardCasesList } from "../components/CasesDashboardCasesList";
import { CasesDashboardFunnelHub } from "../components/CasesDashboardFunnelHub";
import { CasesDashboardPeriodReportButton } from "../components/CasesDashboardPeriodReportButton";
import { CasesDashboardPnlChartCard } from "../components/CasesDashboardPnlChartCard";

export type CasesDashboardLayout = "desktop" | "mobile";

/** Thân trang dùng chung: thứ tự và bố cục khớp V1 (Tháng → Tuần → Hôm nay, rồi Pipeline & Phễu). */
export function CasesDashboardGaragePageBody({
  layout,
}: {
  layout: CasesDashboardLayout;
}) {
  const { t } = useV2Translation();
  const vm = useCasesDashboardGarage();
  const { open: openCase } = useGarageCaseOpenParam();
  const isDesktop = layout === "desktop";
  const kpiGrid = isDesktop
    ? "grid grid-cols-3 gap-4"
    : "grid grid-cols-1 gap-3";

  if (vm.hasError) {
    return (
      <V2Text variant="body" color="destructive">
        {t(
          "v2.casesDashboardGarage.loadError",
          "Không tải được dữ liệu dashboard.",
        )}
      </V2Text>
    );
  }

  const drilldownLabel = vm.drilldown?.label
    ? t(`v2.garageCasesDashboard.stage.${vm.drilldown.label}`, {
        defaultValue: t(
          `v2.garageCasesDashboard.classification.${vm.drilldown.label}`,
          vm.drilldown.label,
        ),
      })
    : "";

  return (
    <V2Stack
      gap="md"
      className={`mx-auto w-full max-w-7xl shrink-0 gap-6 ${isDesktop ? "" : "pb-24"}`}
      data-testid={`cases-dashboard-${layout}`}
    >
      <div className="flex items-center justify-between gap-3">
        <V2Text variant="body-sm" color="muted">
          {t(
            "v2.casesDashboardGarage.subtitle",
            "Số xe đếm theo biển số; số lệnh và tiền cộng theo lệnh.",
          )}
        </V2Text>
        <CasesDashboardPeriodReportButton />
      </div>

      {vm.isLoading ? (
        <V2Text variant="body-sm" color="muted">
          {t("v2.casesDashboardGarage.loading", "Đang tải dữ liệu...")}
        </V2Text>
      ) : null}

      {/* Section 1: 3 Thẻ KPI kỳ theo thứ tự V1 (Tháng này -> Tuần này -> Hôm nay) */}
      {vm.kpi ? (
        <div className={kpiGrid}>
          <CasesDashboardPeriodKpiCard
            title={t("v2.casesDashboardGarage.month", "Xe Tháng này")}
            {...toPeriodKpiCardProps(vm.kpi.month)}
            onCardClick={() =>
              vm.openDrilldown({
                label: t("v2.casesDashboardGarage.month", "Xe Tháng này"),
              })
            }
            onStageClick={(stage) => vm.openDrilldown({ label: stage, stage })}
            testId="kpi-month"
          />
          <CasesDashboardPeriodKpiCard
            title={t("v2.casesDashboardGarage.week", "Xe Tuần này")}
            {...toPeriodKpiCardProps(vm.kpi.week)}
            onCardClick={() =>
              vm.openDrilldown({
                label: t("v2.casesDashboardGarage.week", "Xe Tuần này"),
              })
            }
            onStageClick={(stage) => vm.openDrilldown({ label: stage, stage })}
            testId="kpi-week"
          />
          <CasesDashboardPeriodKpiCard
            title={t("v2.casesDashboardGarage.day", "Xe Hôm nay")}
            {...toPeriodKpiCardProps(vm.kpi.day)}
            onCardClick={() =>
              vm.openDrilldown({
                label: t("v2.casesDashboardGarage.day", "Xe Hôm nay"),
              })
            }
            onStageClick={(stage) => vm.openDrilldown({ label: stage, stage })}
            testId="kpi-day"
          />
        </div>
      ) : null}

      {/* Section 2: Báo cáo Doanh thu · Chi phí · Lợi nhuận 12 tháng */}
      {vm.pnlMonths && vm.pnlMonths.length > 0 ? (
        <CasesDashboardPnlChartCard pnlMonths={vm.pnlMonths} />
      ) : null}

      {/* Section 3: Pipeline Dự Thu & Phễu Chuyển Đổi Dịch Vụ (Card 1 + Card 2 giống V1) */}
      {vm.funnel && vm.kpi ? (
        <CasesDashboardFunnelHub
          funnel={vm.funnel}
          projectedToday={vm.kpi.projectedToday}
          projectedMonth={vm.kpi.projectedMonth}
          selectedMonth={vm.selectedMonth}
          onMonthChange={vm.setSelectedMonth}
          onStageClick={vm.openStage}
          onIntakeClick={() =>
            vm.openDrilldown({
              label: t(
                "v2.casesDashboardGarage.funnel.stageIntake",
                "1. Tổng Tiếp Nhận",
              ),
              stage: "intake",
            })
          }
          onClassificationClick={(classification) =>
            vm.openDrilldown({ label: classification, classification })
          }
        />
      ) : null}

      {vm.drilldown ? (
        <CasesDashboardCasesList
          title={`${t("v2.casesDashboardGarage.vehiclesTitle", "Danh sách xe")} · ${drilldownLabel}`}
          items={vm.vehicles?.items ?? []}
          pagination={vm.vehicles?.pagination}
          loading={vm.vehiclesLoading}
          onPrevious={() => vm.setPage(Math.max(1, vm.page - 1))}
          onNext={() => vm.setPage(vm.page + 1)}
          onClose={vm.closeStage}
          onCaseOpen={openCase}
        />
      ) : null}
    </V2Stack>
  );
}
