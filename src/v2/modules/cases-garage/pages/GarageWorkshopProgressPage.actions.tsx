import { Plus, RefreshCw } from "lucide-react";
import { V2Button, V2Stack } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { GarageWorkshopScreen } from "./GarageWorkshopProgressPage.screen";

export interface GarageWorkshopActionsProps {
  screen: GarageWorkshopScreen;
  isDesktop: boolean;
}

const k = (key: string) => `v2.garageCases.workshop.${key}`;

/** Nút "Thêm xe vào bảng" (khi có quyền) và "Làm mới" của màn tiến độ xưởng. */
export function GarageWorkshopActions({
  screen,
  isDesktop,
}: GarageWorkshopActionsProps) {
  const { t } = useV2Translation();
  const { vm, tr } = screen;
  return (
    <V2Stack className="flex-row gap-2">
      {tr.canAdd ? (
        <V2Button
          variant="primary"
          size="sm"
          className="min-h-11"
          leftIcon={<Plus className="h-4 w-4" />}
          onClick={tr.openAdd}
        >
          {t(k("addVehicle"), "Thêm xe vào bảng")}
        </V2Button>
      ) : null}
      <V2Button
        variant="outline"
        size="sm"
        className="min-h-11"
        leftIcon={<RefreshCw className="h-4 w-4" />}
        onClick={vm.refetch}
        aria-label={t(k("refresh"), "Làm mới")}
      >
        {isDesktop ? t(k("refresh"), "Làm mới") : null}
      </V2Button>
    </V2Stack>
  );
}
