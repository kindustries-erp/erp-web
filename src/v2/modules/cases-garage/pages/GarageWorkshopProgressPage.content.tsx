import {
  GarageWorkshopBoard,
  GarageWorkshopMobileList,
} from "@/v2/core/cases-garage";
import { V2EmptyState, V2Stack, V2Text } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useReceptionOpenParam } from "@/v2/modules/vehicle-receptions-garage";
import type { GarageWorkshopScreen } from "./GarageWorkshopProgressPage.screen";

export interface GarageWorkshopBoardContentProps {
  screen: GarageWorkshopScreen;
  isDesktop: boolean;
}

const k = (key: string) => `v2.garageCases.workshop.${key}`;

/** Thân tiến độ xưởng: lỗi, bảng trống, không khớp bộ lọc, Kanban (desktop) hoặc danh sách thẻ (mobile). */
export function GarageWorkshopBoardContent({
  screen,
  isDesktop,
}: GarageWorkshopBoardContentProps) {
  const { t } = useV2Translation();
  const { vm, sc } = screen;
  // Thẻ tiếp nhận mở drawer phiếu tiếp nhận (gắn ở trang Hoạt động garage, theo `?reception=`).
  const { open: openReception } = useReceptionOpenParam();
  const onOpenReception = (r: { id: string }) => openReception(r.id);

  if (vm.isError) {
    return (
      <V2Text variant="body" color="destructive">
        {t(k("loadError"), "Không tải được tiến độ xưởng.")}
      </V2Text>
    );
  }
  if (vm.boardEmpty) {
    return (
      <V2EmptyState
        title={t(k("emptyBoard"), "Chưa có xe trên bảng")}
        description={t(
          k("emptyBoardHint"),
          "Bấm “Thêm xe vào bảng” để chọn xe theo biển số.",
        )}
      />
    );
  }
  if (vm.filterEmpty) {
    return (
      <V2EmptyState
        title={t(k("emptyFiltered"), "Không có xe khớp bộ lọc")}
        description={t(
          k("emptyFilteredHint"),
          "Đổi phân loại hoặc chọn “Tất cả phân loại”.",
        )}
      />
    );
  }
  if (!isDesktop) {
    return (
      <GarageWorkshopMobileList
        items={vm.items}
        receptions={vm.receptions}
        now={vm.now}
        onOpen={vm.open}
        onOpenReception={onOpenReception}
      />
    );
  }
  return (
    <V2Stack grow className="min-h-0">
      <GarageWorkshopBoard
        items={vm.items}
        receptions={vm.receptions}
        now={vm.now}
        canMoveStatus={vm.canMoveStatus}
        onMoveStatus={sc.request}
        onInvalidMove={sc.invalid}
        onOpen={vm.open}
        onOpenReception={onOpenReception}
      />
    </V2Stack>
  );
}
