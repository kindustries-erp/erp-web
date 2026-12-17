import { useQuery } from "@tanstack/react-query";
import { V2StandardDrawer } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import { calendarEventsApi } from "../../../api/calendarEventsApi";
import { CalendarEventDetail } from "../../molecules/calendar-event-detail";
import "../../../calendarEvents.locale";

export interface CalendarEventDetailDrawerByIdProps {
  eventId: string;
  open: boolean;
  onClose: () => void;
}

/** Drawer chi tiết sự kiện lịch mở theo id (dùng qua tầng `v2/app/composition`). */
export function CalendarEventDetailDrawerById({
  eventId,
  open,
  onClose,
}: CalendarEventDetailDrawerByIdProps) {
  const { t } = useV2Translation();
  const detail = useQuery({
    queryKey: ["v2", "calendar-events", "detail", eventId],
    queryFn: () => calendarEventsApi.get(eventId),
    enabled: open && Boolean(eventId),
  });

  const failed = detail.error || (!detail.isPending && !detail.data);
  return (
    <V2StandardDrawer
      id={`calendar-event:${eventId}`}
      open={open}
      mode="view"
      onClose={onClose}
      title={
        detail.data?.title ??
        t("v2.calendarEvents.widgetTitle", "Lịch sự kiện công ty")
      }
      size="lg"
      loading={detail.isPending}
      error={
        failed
          ? extractV2ApiError(
              detail.error,
              t("v2.calendarEvents.loadError", "Không thể tải sự kiện lịch"),
            )
          : null
      }
    >
      {detail.data && (
        <CalendarEventDetail
          event={detail.data}
          canUpdate={false}
          canDelete={false}
          onBack={onClose}
          onEdit={() => undefined}
          onDelete={() => undefined}
        />
      )}
    </V2StandardDrawer>
  );
}
