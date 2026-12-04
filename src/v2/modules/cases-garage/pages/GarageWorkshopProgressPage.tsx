import { V2PermissionGate } from "@/v2/shared/components";
import { useViewport } from "@/v2/shared/hooks/useViewport";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import type { GarageWorkshopProgressPageProps } from "./GarageWorkshopProgressPage.body";
import { GarageWorkshopProgressPageDesktop } from "./GarageWorkshopProgressPage.desktop";
import { GarageWorkshopProgressPageMobile } from "./GarageWorkshopProgressPage.mobile";

export type { GarageWorkshopProgressPageProps };

function GarageWorkshopProgressContent(props: GarageWorkshopProgressPageProps) {
  const { isMobile } = useViewport();
  return isMobile ? (
    <GarageWorkshopProgressPageMobile {...props} />
  ) : (
    <GarageWorkshopProgressPageDesktop {...props} />
  );
}

/** Trang tiến độ xưởng (`/garage-workshop-progress`): chặn đọc khi thiếu `garage_workshop:read`, rồi chọn bố cục theo viewport. */
export function GarageWorkshopProgressPage(
  props: GarageWorkshopProgressPageProps,
) {
  return (
    <V2PermissionGate
      permission={{
        collection: V2ErpResource.GARAGE_WORKSHOP,
        action: V2ErpAction.READ,
      }}
    >
      <GarageWorkshopProgressContent {...props} />
    </V2PermissionGate>
  );
}
