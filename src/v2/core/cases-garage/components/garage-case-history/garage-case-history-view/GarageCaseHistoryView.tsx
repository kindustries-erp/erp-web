import { V2Skeleton } from "@/v2/shared/components/atoms/v2-skeleton";
import { V2Stack } from "@/v2/shared/components/atoms/v2-stack";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import {
  DrawerAuditTimeline,
  type DrawerAuditItem,
} from "@/v2/shared/components/molecules/v2-drawer-audit-timeline";
import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";

export interface GarageCaseHistoryViewProps {
  /** Dựng bằng `buildGarageCaseHistory`; undefined là chưa đủ dữ liệu. */
  items?: DrawerAuditItem[];
  /** Thiếu một nguồn thì không hiện lịch sử thiếu mốc. */
  failed?: boolean;
}

/** Tab Lịch sử của phiếu, chỉ xem. */
export function GarageCaseHistoryView({
  items,
  failed,
}: GarageCaseHistoryViewProps) {
  const { t } = useV2Translation();

  if (failed) {
    return (
      <V2Text variant="caption" color="muted" role="alert">
        {t("v2.garageCaseHistory.loadFailed")}
      </V2Text>
    );
  }
  if (!items) return <V2Skeleton className="h-48 w-full" />;

  return (
    <DrawerSection
      title={t("v2.garageCaseHistory.title")}
      count={items.length}
      collapsible={false}
    >
      <V2Stack gap="xs" data-testid="garage-case-history">
        <V2Text variant="caption" color="muted">
          {t("v2.garageCaseHistory.sourceNote")}
        </V2Text>
        <DrawerAuditTimeline
          items={items}
          emptyMessage={t("v2.garageCaseHistory.empty")}
        />
      </V2Stack>
    </DrawerSection>
  );
}
