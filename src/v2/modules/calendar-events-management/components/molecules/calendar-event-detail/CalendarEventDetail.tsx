import * as React from "react";
import { ArrowLeft, Calendar, Pencil, Trash2, User } from "lucide-react";
import {
  V2Badge,
  V2BadgeSize,
  V2Button,
  V2Icon,
  V2Text,
} from "@/v2/shared/components/atoms";
import {
  V2AttachmentsPanel,
  V2AttachmentsVariant,
} from "@/v2/shared/components/organisms/v2-attachments-panel";
import { createV2OwnerFilesApi } from "@/v2/shared/files";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { getCalendarEventAttachmentsBasePath } from "../../../api/calendarEventsApi";
import {
  CALENDAR_COLOR_STYLES,
  type CalendarEventItem,
} from "../../../types/calendarEvent.type";

export interface CalendarEventDetailProps {
  event: CalendarEventItem;
  canUpdate?: boolean;
  canDelete?: boolean;
  onBack: () => void;
  onEdit: (event: CalendarEventItem) => void;
  onDelete: (event: CalendarEventItem) => void;
}

export const CalendarEventDetail: React.FC<CalendarEventDetailProps> = ({
  event,
  canUpdate = false,
  canDelete = false,
  onBack,
  onEdit,
  onDelete,
}) => {
  const { t, locale } = useV2Translation();
  const attachmentsApi = React.useMemo(
    () => createV2OwnerFilesApi(getCalendarEventAttachmentsBasePath(event.id)),
    [event.id],
  );

  const dateText = React.useMemo(() => {
    const loc = locale === "en" ? "en-US" : "vi-VN";
    const start = new Date(event.startAt);
    const datePart = new Intl.DateTimeFormat(loc, {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    }).format(start);
    if (event.isAllDay) {
      return `${datePart} · ${t("v2.calendarEvents.allDay", "Cả ngày")}`;
    }
    const timeFmt = new Intl.DateTimeFormat(loc, {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
    const endPart = event.endAt
      ? ` – ${timeFmt.format(new Date(event.endAt))}`
      : "";
    return `${datePart} · ${timeFmt.format(start)}${endPart}`;
  }, [event, locale, t]);

  const color = CALENDAR_COLOR_STYLES[event.colorToken];

  return (
    <div
      className="flex flex-col h-full min-h-0"
      data-testid="calendar-event-detail"
    >
      <div className="flex items-center justify-between gap-2 pb-2 border-b border-[color:var(--item-border-subtle,var(--border))] shrink-0">
        <V2Button
          type="button"
          variant="ghost"
          size="xs"
          onClick={onBack}
          className="gap-1 -ml-1"
        >
          <V2Icon icon={ArrowLeft} size={13} />
          <V2Text as="span" variant="caption" className="text-inherit">
            {t("v2.calendarEvents.backToList", "Quay lại")}
          </V2Text>
        </V2Button>
        <div className="flex items-center gap-1">
          {canUpdate && (
            <V2Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={() => onEdit(event)}
              aria-label={t("v2.calendarEvents.editBtn", "Chỉnh sửa")}
            >
              <V2Icon icon={Pencil} size={13} />
            </V2Button>
          )}
          {canDelete && (
            <V2Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={() => onDelete(event)}
              aria-label={t("v2.calendarEvents.deleteBtn", "Xóa")}
              className="text-destructive hover:text-destructive"
            >
              <V2Icon icon={Trash2} size={13} />
            </V2Button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto py-3 space-y-3 custom-scrollbar min-h-0">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <V2Badge size={V2BadgeSize.XS} className={color.badge}>
              {t(
                `v2.calendarEvents.colors.${event.colorToken}`,
                event.colorToken,
              )}
            </V2Badge>
            <V2Text
              as="h4"
              variant="body-sm"
              weight="semibold"
              className="m-0 text-foreground"
            >
              {event.title}
            </V2Text>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs text-muted-fg">
            <V2Text
              as="span"
              variant="caption"
              className="inline-flex items-center gap-1 text-muted-fg"
            >
              <V2Icon icon={Calendar} size={12} />
              {dateText}
            </V2Text>
            {event.createdByName && (
              <V2Text
                as="span"
                variant="caption"
                className="inline-flex items-center gap-1 text-muted-fg"
              >
                <V2Icon icon={User} size={12} />
                {event.createdByName}
              </V2Text>
            )}
          </div>
          {event.description && (
            <V2Text
              variant="caption"
              className="block whitespace-pre-wrap text-foreground opacity-90 pt-1"
            >
              {event.description}
            </V2Text>
          )}
        </div>

        <div className="pt-2 border-t border-[color:var(--item-border-subtle,var(--border))] space-y-2">
          <V2Text
            as="div"
            variant="caption"
            weight="semibold"
            className="text-foreground"
          >
            {t("v2.calendarEvents.attachmentsTitle", "Tài liệu đính kèm")}
          </V2Text>
          <V2AttachmentsPanel
            api={attachmentsApi}
            canEdit={canUpdate}
            variant={V2AttachmentsVariant.COMPACT}
            drawerZIndex={600}
          />
        </div>
      </div>
    </div>
  );
};
