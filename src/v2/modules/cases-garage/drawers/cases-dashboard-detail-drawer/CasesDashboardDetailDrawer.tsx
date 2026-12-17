import * as React from "react";
import { Car } from "lucide-react";
import { V2Badge } from "@/v2/shared/components/atoms";
import {
  V2TabBar,
  V2TabBarVariant,
  type V2TabItemData,
} from "@/v2/shared/components/molecules/v2-tab-bar";
import { V2StandardDrawer } from "@/v2/shared/components/organisms/v2-standard-drawer";
import { V2StandardTable } from "@/v2/shared/components/organisms/v2-standard-table";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatNumber } from "@/v2/shared/utils/v2TableFormat";
import {
  CASES_DASHBOARD_CLASSES,
  CASES_DASHBOARD_FUNNEL_STAGES,
  type CasesDashboardClass,
  type CasesDashboardStage,
} from "../../domain/casesDashboard.type";
import { toVehicleRows } from "../../domain/casesDashboard.view";
import { buildDashboardDetailColumns } from "./CasesDashboardDetailDrawer.columns";
import type { CasesDashboardDetailDrawerProps } from "./CasesDashboardDetailDrawer.type";
import { CasesDashboardDetailRightPanel } from "./CasesDashboardDetailRightPanel";

/** Drawer V2 chi tiết danh sách xe/phiếu khi bấm vào card KPI, phân loại hoặc tiến độ phễu. */
export function CasesDashboardDetailDrawer({
  open,
  modal = true,
  drilldown,
  items,
  pagination,
  loading,
  onClose,
  onFilterChange,
  onPageChange,
  onCaseOpen,
}: CasesDashboardDetailDrawerProps) {
  const { t } = useV2Translation();
  const rows = React.useMemo(() => toVehicleRows(items), [items]);
  const columns = React.useMemo(
    () => buildDashboardDetailColumns(t, onCaseOpen),
    [t, onCaseOpen],
  );

  if (!drilldown) return null;

  const isFunnel = Boolean(drilldown.isFunnel);
  const titleLabel = t(`v2.garageCasesDashboard.stage.${drilldown.label}`, {
    defaultValue: t(
      `v2.garageCasesDashboard.classification.${drilldown.label}`,
      drilldown.label,
    ),
  });
  const subtitle =
    drilldown.date_from && drilldown.date_to
      ? `${t("v2.casesDashboardGarage.dateRange", "Khoảng thời gian")}: ${drilldown.date_from} → ${drilldown.date_to}`
      : undefined;

  const totalVehicles = pagination?.total ?? rows.length;
  const totalCases = rows.reduce((s, r) => s + r.caseCount, 0);
  const totalAmount = rows.reduce((s, r) => s + r.amount, 0);

  const filterTabs: V2TabItemData[] = isFunnel
    ? [
        { key: "ALL", label: t("v2.common.all", "Tất cả") },
        ...CASES_DASHBOARD_FUNNEL_STAGES.map((st) => ({
          key: st,
          label: t(`v2.garageCasesDashboard.stage.${st}`, st),
        })),
      ]
    : [
        { key: "ALL", label: t("v2.common.all", "Tất cả") },
        ...CASES_DASHBOARD_CLASSES.map((cls) => ({
          key: cls,
          label: t(`v2.garageCasesDashboard.classification.${cls}`, cls),
        })),
      ];

  const activeFilterKey = isFunnel
    ? (drilldown.stage ?? "ALL")
    : (drilldown.classification ?? "ALL");

  const handleFilterTab = (key: string) => {
    if (isFunnel) {
      onFilterChange({
        stage: key === "ALL" ? undefined : (key as CasesDashboardStage),
      });
    } else {
      onFilterChange({
        classification:
          key === "ALL" ? undefined : (key as CasesDashboardClass),
      });
    }
  };

  return (
    <V2StandardDrawer
      open={open}
      modal={modal}
      onClose={onClose}
      mode="view"
      size="xl"
      layout="2-columns"
      fillHeight
      icon={<Car className="h-4 w-4" />}
      title={titleLabel}
      subtitle={subtitle}
      titleExtra={
        <V2Badge variant="outline">
          {formatNumber(totalVehicles)}{" "}
          {t("v2.garageCasesDashboard.kpi.vehiclesUnit", "xe")}
        </V2Badge>
      }
      rightPanel={
        <CasesDashboardDetailRightPanel
          totalVehicles={totalVehicles}
          totalCases={totalCases}
          totalAmount={totalAmount}
        />
      }
      actions={[
        {
          label: t("v2.casesDashboardGarage.close", "Đóng"),
          variant: "outline",
          onClick: onClose,
        },
      ]}
    >
      <div
        className="flex h-full min-h-0 flex-col gap-3"
        data-testid="cases-dashboard-detail-drawer"
      >
        <V2TabBar
          tabs={filterTabs}
          activeTabKey={activeFilterKey}
          onTabChange={handleFilterTab}
          variant={V2TabBarVariant.UNDERLINE}
        />
        <div className="min-h-0 flex-1">
          <V2StandardTable
            tableId="cases-dashboard-detail-vehicles"
            mode="server"
            columns={columns}
            items={rows}
            total={pagination?.total ?? rows.length}
            loading={loading}
            getRowKey={(row) => row.key}
            hideToolbar
            enableColumnVisibility={false}
            initialQuery={{
              page: pagination?.page ?? 1,
              pageSize: pagination?.pageSize ?? 20,
            }}
            onQueryChange={(q) => {
              if (q.page && q.page !== pagination?.page) onPageChange(q.page);
            }}
          />
        </div>
      </div>
    </V2StandardDrawer>
  );
}
