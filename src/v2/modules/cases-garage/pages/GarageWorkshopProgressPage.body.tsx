import { Wrench } from "lucide-react";
import { V2PageLayout, V2Stack } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { GarageWorkshopActions } from "./GarageWorkshopProgressPage.actions";
import { GarageWorkshopBoardContent } from "./GarageWorkshopProgressPage.content";
import { GarageWorkshopDialogs } from "./GarageWorkshopProgressPage.dialogs";
import { GarageWorkshopFilters } from "./GarageWorkshopProgressPage.filters";
import { useGarageWorkshopScreen } from "./GarageWorkshopProgressPage.screen";

export type GarageWorkshopLayout = "desktop" | "mobile";

export interface GarageWorkshopProgressPageProps {
  /** Chi nhánh ERP đang chọn (header `x-erp-branch-id`); bỏ trống là mọi chi nhánh. */
  branchId?: string;
}

const k = (key: string) => `v2.garageCases.workshop.${key}`;

/** Thân trang dùng chung trên `V2PageLayout`; desktop hiện board Kanban, mobile hiện tab status + thẻ. */
export function GarageWorkshopProgressPageBody({
  branchId,
  layout,
}: GarageWorkshopProgressPageProps & { layout: GarageWorkshopLayout }) {
  const { t } = useV2Translation();
  const screen = useGarageWorkshopScreen(branchId);
  const { vm, scope, setScope } = screen;
  const isDesktop = layout === "desktop";

  return (
    <V2PageLayout
      data-testid={`garage-workshop-${layout}`}
      title={t(k("title"), "Tiến độ xưởng")}
      icon={<Wrench className="h-5 w-5" />}
      desc={
        vm.isLoading
          ? t(
              k("subtitle"),
              "Theo dõi từng xe theo trạng thái và công đoạn trong ngày",
            )
          : t(k("vehicles"), {
              defaultValue: String(vm.items.length),
              count: vm.items.length,
            })
      }
      actions={<GarageWorkshopActions screen={screen} isDesktop={isDesktop} />}
      middleContent={
        <GarageWorkshopFilters
          isDesktop={isDesktop}
          search={vm.search}
          onSearchChange={vm.setSearch}
          classification={vm.classification}
          onClassificationChange={vm.setClassification}
          showScope={Boolean(branchId)}
          scope={scope}
          onScopeChange={setScope}
        />
      }
    >
      <V2Stack grow className="min-h-0 overflow-auto pb-4">
        <GarageWorkshopBoardContent screen={screen} isDesktop={isDesktop} />
      </V2Stack>
      <GarageWorkshopDialogs vm={vm} tr={screen.tr} sc={screen.sc} />
    </V2PageLayout>
  );
}
