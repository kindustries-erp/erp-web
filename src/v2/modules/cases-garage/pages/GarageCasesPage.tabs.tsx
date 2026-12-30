import {
  CalendarCheck,
  Car,
  ClipboardList,
  Coins,
  LayoutGrid,
  Wallet,
  Wrench,
} from "lucide-react";
import type { GarageCaseListItem } from "@/v2/core/cases-garage";
import { V2Stack } from "@/v2/shared/components/atoms/v2-stack";
import type { V2ModuleTab } from "@/v2/shared/components/templates/v2-module-page";
import type { V2TabMetric } from "@/v2/shared/components/molecules/v2-tab-bar";
import { formatCompactCurrency } from "@/v2/shared/utils/formatCompactCurrency";
import { formatFullCurrency } from "@/v2/shared/utils/formatFullCurrency";
import { CasesDashboardGaragePage } from "./CasesDashboardGaragePage";
import { GarageWorkshopProgressEmbedded } from "./GarageWorkshopProgressPage.embedded";
import {
  groupedTooltip,
  numberFormatter,
  withChipStats,
} from "./GarageCasesPage.chip";
import type { GarageCasesTabsInput } from "./GarageCasesPage.tabs.type";

export const GARAGE_WORKSHOP_TAB_KEY = "workshop";
/** Tab mở khi URL chưa có `tab`: Tổng quan, cũng là chip đầu tiên. */
export const GARAGE_DEFAULT_TAB_KEY = "overview";

export type { GarageCasesTabsInput };

/**
 * Các tab trang Hoạt động garage: Tổng quan đứng đầu, rồi theo đường đi của xe: Tiếp nhận xe,
 * Phiếu dịch vụ, Tiến độ xưởng. Phiếu OJ (đồng bộ từ TK2) vẫn là một tab riêng (`?tab=oj`) nhưng gộp chung chip
 * với Phiếu dịch vụ; người dùng đổi qua lại bằng bộ chọn nguồn trên thanh công cụ của bảng.
 */
export function buildGarageCasesTabs({
  t,
  receptionsTab,
  casesTab,
  ojTab,
  canReadWorkshop,
  branchId,
  stats,
  onOpenExport,
  onOpenGuide,
}: GarageCasesTabsInput): V2ModuleTab<GarageCaseListItem>[] {
  const vehiclesSuffix = t(
    "v2.garageCasesPage.tabs.stats.vehiclesSuffix",
    "xe",
  );
  const casesSuffix = t("v2.garageCasesPage.tabs.stats.casesSuffix", "phiếu");
  const monthGroup = t(
    "v2.garageCasesPage.tabs.stats.monthGroup",
    "Trong tháng này",
  );
  const counts = stats?.tabCounts;
  const money = (value: number) => formatCompactCurrency(value);

  const overviewMetrics: V2TabMetric[] | undefined = stats
    ? [
        {
          value: `${numberFormatter.format(stats.monthVehicles)} ${vehiclesSuffix}`,
          icon: Car,
          tooltip: t(
            "v2.garageCasesPage.tabs.stats.monthVehicles",
            "Xe trong tháng này",
          ),
        },
        {
          value: money(stats.monthRevenue),
          fullValue: formatFullCurrency(stats.monthRevenue),
          icon: Coins,
          tooltip: t(
            "v2.garageCasesPage.tabs.stats.monthRevenue",
            "Doanh thu tháng này",
          ),
        },
      ]
    : undefined;

  const overviewTab: V2ModuleTab<GarageCaseListItem> = {
    key: "overview",
    label: t("v2.garageCasesPage.tabs.overview", "Tổng quan"),
    icon: LayoutGrid,
    tone: "neutral",
    kind: "dashboard",
    metrics: overviewMetrics,
    tooltipRows: overviewMetrics
      ? groupedTooltip(monthGroup, overviewMetrics)
      : undefined,
    content: (
      <V2Stack className="min-h-0 flex-1 overflow-y-auto">
        <CasesDashboardGaragePage embedded />
      </V2Stack>
    ),
  };

  return [
    overviewTab,
    ...(receptionsTab
      ? [
          withChipStats(
            { ...receptionsTab, icon: CalendarCheck, tone: "warning" as const },
            counts
              ? { count: counts.receptions, suffix: vehiclesSuffix }
              : undefined,
            undefined,
            t(
              "v2.garageCasesPage.tabs.stats.receptionsScope",
              "Xe đang chờ lập phiếu dịch vụ",
            ),
          ),
        ]
      : []),
    withChipStats(
      { ...casesTab, icon: ClipboardList, tone: "success" as const },
      counts ? { count: counts.cases, suffix: casesSuffix } : undefined,
      stats
        ? [
            {
              value: money(stats.monthOutstanding),
              fullValue: formatFullCurrency(stats.monthOutstanding),
              icon: Wallet,
              tooltip: t(
                "v2.garageCasesPage.tabs.stats.monthOutstanding",
                "Còn phải thu tháng này",
              ),
            },
          ]
        : undefined,
      t(
        "v2.garageCasesPage.tabs.stats.casesScope",
        "Phiếu trong tháng này, gồm cả phiếu hủy",
      ),
    ),
    ...(ojTab ? [{ ...ojTab, groupWith: casesTab.key }] : []),
    ...(canReadWorkshop
      ? [
          withChipStats(
            {
              key: GARAGE_WORKSHOP_TAB_KEY,
              label: t("v2.garageCasesPage.tabs.workshop", "Tiến độ xưởng"),
              icon: Wrench,
              tone: "neutral" as const,
              kind: "dashboard" as const,
              content: (
                <GarageWorkshopProgressEmbedded
                  branchId={branchId}
                  onOpenExport={onOpenExport}
                  onOpenGuide={onOpenGuide}
                />
              ),
            },
            counts
              ? { count: counts.workshop, suffix: vehiclesSuffix }
              : undefined,
            stats
              ? [
                  {
                    value: money(stats.inProgressAmount),
                    fullValue: formatFullCurrency(stats.inProgressAmount),
                    icon: Coins,
                    tooltip: t(
                      "v2.garageCasesPage.tabs.stats.inProgressAmount",
                      "Giá trị phiếu đang làm trong tháng",
                    ),
                  },
                ]
              : undefined,
            t(
              "v2.garageCasesPage.tabs.stats.workshopScope",
              "Xe chưa xong trên bảng xưởng, gồm xe chờ tiếp nhận",
            ),
          ),
        ]
      : []),
  ];
}
