import { CalendarCheck, ClipboardList, LayoutGrid, Wrench } from "lucide-react";
import type { GarageCaseListItem } from "@/v2/core/cases-garage";
import { V2Stack } from "@/v2/shared/components/atoms/v2-stack";
import type { V2ModuleTab } from "@/v2/shared/components/templates/v2-module-page";
import { CasesDashboardGaragePage } from "./CasesDashboardGaragePage";
import { GarageWorkshopProgressEmbedded } from "./GarageWorkshopProgressPage.embedded";

type Translate = (key: string, fallback: string) => string;

export const GARAGE_WORKSHOP_TAB_KEY = "workshop";

export interface GarageCasesTabsInput {
  t: Translate;
  /** Tab Tiếp nhận xe do module khác dựng; ép kiểu dòng vì khung không trộn dòng giữa các tab. */
  receptionsTab?: V2ModuleTab<GarageCaseListItem>;
  casesTab: V2ModuleTab<GarageCaseListItem>;
  canReadWorkshop: boolean;
  /** Chi nhánh ERP đang chọn ở shell, truyền cho tab Tiến độ xưởng. */
  branchId?: string;
}

/**
 * Các tab trang Hoạt động garage theo thứ tự xe đi qua xưởng: Tổng quan, Tiếp nhận xe,
 * Phiếu dịch vụ, Tiến độ xưởng. Chip có icon và chấm màu như trang Tồn kho Garage.
 */
export function buildGarageCasesTabs({
  t,
  receptionsTab,
  casesTab,
  canReadWorkshop,
  branchId,
}: GarageCasesTabsInput): V2ModuleTab<GarageCaseListItem>[] {
  return [
    {
      key: "overview",
      label: t("v2.garageCasesPage.tabs.overview", "Tổng quan"),
      icon: LayoutGrid,
      tone: "neutral",
      kind: "dashboard",
      content: (
        <V2Stack className="min-h-0 flex-1 overflow-y-auto">
          <CasesDashboardGaragePage embedded />
        </V2Stack>
      ),
    },
    ...(receptionsTab
      ? [{ ...receptionsTab, icon: CalendarCheck, tone: "warning" as const }]
      : []),
    { ...casesTab, icon: ClipboardList, tone: "success" },
    ...(canReadWorkshop
      ? [
          {
            key: GARAGE_WORKSHOP_TAB_KEY,
            label: t("v2.garageCasesPage.tabs.workshop", "Tiến độ xưởng"),
            icon: Wrench,
            tone: "neutral" as const,
            kind: "dashboard" as const,
            content: <GarageWorkshopProgressEmbedded branchId={branchId} />,
          },
        ]
      : []),
  ];
}
