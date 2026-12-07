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
import type { GarageCasesTabStats } from "./GarageCasesPage.stats";

type Translate = (key: string, fallback: string) => string;

export const GARAGE_WORKSHOP_TAB_KEY = "workshop";

const numberFormatter = new Intl.NumberFormat("vi-VN");

export interface GarageCasesTabsInput {
  t: Translate;
  /** Tab Tiếp nhận xe do module khác dựng; ép kiểu dòng vì khung không trộn dòng giữa các tab. */
  receptionsTab?: V2ModuleTab<GarageCaseListItem>;
  casesTab: V2ModuleTab<GarageCaseListItem>;
  canReadWorkshop: boolean;
  /** Chi nhánh ERP đang chọn ở shell, truyền cho tab Tiến độ xưởng. */
  branchId?: string;
  /** Số liệu chip (KPI tháng và giai đoạn); thiếu thì chip không có số. */
  stats?: GarageCasesTabStats;
  canSync?: boolean;
  onOpenExport?: () => void;
  onOpenSync?: () => void;
  onOpenGuide?: () => void;
}

/** Gắn số liệu vào chip, giữ số của tab đã có sẵn nếu tab đó tự cung cấp. */
function withChipStats<T extends V2ModuleTab<GarageCaseListItem>>(
  tab: T,
  badge: { count: number; suffix: string } | undefined,
  metrics: V2TabMetric[] | undefined,
): T {
  if (!badge) return tab;
  return {
    ...tab,
    badgeCount: tab.badgeCount ?? badge.count,
    badgeCountSuffix: tab.badgeCountSuffix ?? badge.suffix,
    metrics: tab.metrics ?? metrics,
  };
}

/**
 * Các tab trang Hoạt động garage theo thứ tự xe đi qua xưởng: Tổng quan, Tiếp nhận xe,
 * Phiếu dịch vụ, Tiến độ xưởng. Chip có icon, chấm màu và số liệu như trang Tồn kho Garage.
 */
export function buildGarageCasesTabs({
  t,
  receptionsTab,
  casesTab,
  canReadWorkshop,
  branchId,
  stats,
  canSync,
  onOpenExport,
  onOpenSync,
  onOpenGuide,
}: GarageCasesTabsInput): V2ModuleTab<GarageCaseListItem>[] {
  const vehiclesSuffix = t(
    "v2.garageCasesPage.tabs.stats.vehiclesSuffix",
    "xe",
  );
  const casesSuffix = t("v2.garageCasesPage.tabs.stats.casesSuffix", "phiếu");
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

  return [
    {
      key: "overview",
      label: t("v2.garageCasesPage.tabs.overview", "Tổng quan"),
      icon: LayoutGrid,
      tone: "neutral",
      kind: "dashboard",
      metrics: overviewMetrics,
      content: (
        <V2Stack className="min-h-0 flex-1 overflow-y-auto">
          <CasesDashboardGaragePage embedded />
        </V2Stack>
      ),
    },
    ...(receptionsTab
      ? [
          withChipStats(
            { ...receptionsTab, icon: CalendarCheck, tone: "warning" as const },
            stats
              ? { count: stats.intakeVehicles, suffix: vehiclesSuffix }
              : undefined,
            undefined,
          ),
        ]
      : []),
    withChipStats(
      { ...casesTab, icon: ClipboardList, tone: "success" as const },
      stats ? { count: stats.monthCases, suffix: casesSuffix } : undefined,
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
    ),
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
                  canSync={canSync}
                  onOpenExport={onOpenExport}
                  onOpenSync={onOpenSync}
                  onOpenGuide={onOpenGuide}
                />
              ),
            },
            stats
              ? { count: stats.inProgressVehicles, suffix: vehiclesSuffix }
              : undefined,
            stats
              ? [
                  {
                    value: money(stats.inProgressAmount),
                    fullValue: formatFullCurrency(stats.inProgressAmount),
                    icon: Coins,
                    tooltip: t(
                      "v2.garageCasesPage.tabs.stats.inProgressAmount",
                      "Giá trị lệnh đang làm",
                    ),
                  },
                ]
              : undefined,
          ),
        ]
      : []),
  ];
}
