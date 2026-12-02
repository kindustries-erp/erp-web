import { V2Text } from "@/v2/shared/components";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useViewport } from "@/v2/shared/hooks/useViewport";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import type { GarageWorkshopProgressPageProps } from "./GarageWorkshopProgressPage.body";
import { GarageWorkshopProgressPageDesktop } from "./GarageWorkshopProgressPage.desktop";
import { GarageWorkshopProgressPageMobile } from "./GarageWorkshopProgressPage.mobile";

export type { GarageWorkshopProgressPageProps };

/** Trang tiến độ xưởng (`/garage-workshop-progress`): chặn đọc khi thiếu `garage_workshop:read`, rồi chọn bố cục theo viewport. */
export function GarageWorkshopProgressPage(
  props: GarageWorkshopProgressPageProps,
) {
  const allowed = useV2HasPermission({
    collection: V2ErpResource.GARAGE_WORKSHOP,
    action: V2ErpAction.READ,
  });
  const { t } = useV2Translation();
  const { isMobile } = useViewport();

  if (!allowed) {
    return (
      <div
        role="alert"
        className="mx-auto max-w-md space-y-1 py-12 text-center"
      >
        <V2Text as="h2" variant="h3" weight="bold">
          {t("v2.guard.forbidden")}
        </V2Text>
        <V2Text variant="body-sm" color="muted">
          {t("v2.guard.forbiddenHint")}
        </V2Text>
      </div>
    );
  }

  return isMobile ? (
    <GarageWorkshopProgressPageMobile {...props} />
  ) : (
    <GarageWorkshopProgressPageDesktop {...props} />
  );
}
