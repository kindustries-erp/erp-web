import { V2Stack } from "@/v2/shared/components";
import { useViewport } from "@/v2/shared/hooks/useViewport";
import { GarageWorkshopActions } from "./GarageWorkshopProgressPage.actions";
import { GarageWorkshopBoardContent } from "./GarageWorkshopProgressPage.content";
import { GarageWorkshopDialogs } from "./GarageWorkshopProgressPage.dialogs";
import { GarageWorkshopFilters } from "./GarageWorkshopProgressPage.filters";
import { useGarageWorkshopScreen } from "./GarageWorkshopProgressPage.screen";

/**
 * Tiến độ xưởng nhúng làm một tab của trang Hoạt động garage: không có header riêng,
 * thanh lọc và nút thao tác nằm ngay trong tab. Bộ lọc nằm trên URL (`workshop.*`).
 */
export interface GarageWorkshopProgressEmbeddedProps {
  /** Chi nhánh ERP đang chọn (header `x-erp-branch-id`); bỏ trống là mọi chi nhánh. */
  branchId?: string;
}

export function GarageWorkshopProgressEmbedded({
  branchId,
}: GarageWorkshopProgressEmbeddedProps) {
  const { isMobile } = useViewport();
  const isDesktop = !isMobile;
  const screen = useGarageWorkshopScreen(branchId);
  const { vm, scope, setScope } = screen;

  return (
    <V2Stack
      grow
      className="min-h-0 gap-3"
      data-testid="garage-workshop-embedded"
    >
      <V2Stack
        className={
          isDesktop ? "flex-row items-center justify-between gap-2" : "gap-2"
        }
      >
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
        <GarageWorkshopActions screen={screen} isDesktop={isDesktop} />
      </V2Stack>
      <V2Stack grow className="min-h-0 overflow-auto pb-4">
        <GarageWorkshopBoardContent screen={screen} isDesktop={isDesktop} />
      </V2Stack>
      <GarageWorkshopDialogs vm={vm} tr={screen.tr} sc={screen.sc} />
    </V2Stack>
  );
}
