import * as React from "react";
import {
  V2EmptyState,
  V2Stack,
  V2TabBar,
  V2TabBarVariant,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  WORKSHOP_STATUSES,
  entriesOfStatus,
  workshopEntryId,
  type WorkshopCaseStatus,
  type WorkshopCaseView,
  type WorkshopReceptionView,
} from "../../workshop";
import { GarageWorkshopEntryCard } from "./GarageWorkshopEntryCard";

export interface GarageWorkshopMobileListProps<C extends WorkshopCaseView> {
  items: C[];
  /** Phiếu tiếp nhận chờ báo giá, hiện ở tab Tiếp nhận. */
  receptions?: WorkshopReceptionView[];
  now: Date;
  onOpen: (item: C) => void;
  onOpenReception?: (item: WorkshopReceptionView) => void;
  /** Status mở sẵn; mặc định "Đang làm" (việc xưởng theo dõi nhiều nhất). */
  defaultStatus?: WorkshopCaseStatus;
}

const NO_RECEPTIONS: WorkshopReceptionView[] = [];

/** Mobile: thanh chọn status (kèm số xe) và danh sách thẻ một cột; chạm thẻ xe để cập nhật tiến độ, thẻ tiếp nhận để mở phiếu. */
export function GarageWorkshopMobileList<C extends WorkshopCaseView>({
  items,
  receptions = NO_RECEPTIONS,
  now,
  onOpen,
  onOpenReception,
  defaultStatus = "IN_PROGRESS",
}: GarageWorkshopMobileListProps<C>) {
  const { t } = useV2Translation();
  const [status, setStatus] = React.useState<WorkshopCaseStatus>(defaultStatus);
  const visible = React.useMemo(
    () => entriesOfStatus(items, receptions, status),
    [items, receptions, status],
  );
  const tabs = WORKSHOP_STATUSES.map((s) => ({
    key: s.key,
    label: t(s.labelKey, s.defaultLabel),
    badgeCount: entriesOfStatus(items, receptions, s.key).length,
  }));

  return (
    <V2Stack gap="sm" data-testid="workshop-mobile-list">
      <V2TabBar
        variant={V2TabBarVariant.HEADER}
        tabs={tabs}
        activeTabKey={status}
        onTabChange={(k) => setStatus(k as WorkshopCaseStatus)}
        ariaLabel={t("v2.garageCases.workshop.title", "Tiến độ xưởng")}
      />
      {visible.length ? (
        <V2Stack gap="xs" className="pb-[env(safe-area-inset-bottom)]">
          {visible.map((entry) => (
            <GarageWorkshopEntryCard
              key={workshopEntryId(entry)}
              entry={entry}
              now={now}
              onOpen={onOpen}
              onOpenReception={onOpenReception}
            />
          ))}
        </V2Stack>
      ) : (
        <V2EmptyState
          title={t("v2.garageCases.workshop.emptyLane", "Không có xe")}
        />
      )}
    </V2Stack>
  );
}
