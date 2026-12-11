import { createPortal } from "react-dom";
import { V2Stack, useV2ToolbarPortal } from "@/v2/shared/components";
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
  canSync?: boolean;
  onOpenExport?: () => void;
  onOpenSync?: () => void;
  onOpenGuide?: () => void;
}

export function GarageWorkshopProgressEmbedded({
  branchId,
  canSync,
  onOpenExport,
  onOpenSync,
  onOpenGuide,
}: GarageWorkshopProgressEmbeddedProps) {
  const { isMobile } = useViewport();
  const isDesktop = !isMobile;
  const portalTarget = useV2ToolbarPortal();
  const screen = useGarageWorkshopScreen(branchId);
  const { vm, scope, setScope } = screen;

  const toolbar = (
    <V2Stack
      className={
        isDesktop
          ? "flex-row flex-wrap items-center justify-end gap-1.5 sm:gap-2"
          : "w-full gap-2"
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
      <GarageWorkshopActions
        screen={screen}
        canSync={canSync}
        onOpenExport={onOpenExport}
        onOpenSync={onOpenSync}
        onOpenGuide={onOpenGuide}
      />
    </V2Stack>
  );

  return (
    <V2Stack
      grow
      className="min-h-0 gap-3"
      data-testid="garage-workshop-embedded"
    >
      {portalTarget ? createPortal(toolbar, portalTarget) : toolbar}
      <V2Stack grow className="min-h-0 overflow-auto pb-4">
        <GarageWorkshopBoardContent screen={screen} isDesktop={isDesktop} />
      </V2Stack>
      <GarageWorkshopDialogs vm={vm} tr={screen.tr} sc={screen.sc} />
    </V2Stack>
  );
}
