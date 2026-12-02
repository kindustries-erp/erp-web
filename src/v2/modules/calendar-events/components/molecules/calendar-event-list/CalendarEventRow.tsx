import * as React from "react";
import { CheckCircle2, Circle, Paperclip, Pencil, Trash2 } from "lucide-react";
import {
  V2Badge,
  V2BadgeSize,
  V2BadgeVariant,
  V2Button,
  V2Icon,
  V2Text,
} from "@/v2/shared/components/atoms";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import {
  CALENDAR_COLOR_STYLES,
  type CalendarEventItem,
} from "../../../types/calendarEvent.type";

export interface CalendarEventRowProps {
  event: CalendarEventItem;
  canUpdate?: boolean;
  canDelete?: boolean;
  onSelect: (event: CalendarEventItem) => void;
  onEdit: (event: CalendarEventItem) => void;
  onToggleComplete: (event: CalendarEventItem) => void;
  onDelete: (event: CalendarEventItem) => void;
}

const formatTimeRange = (
  event: CalendarEventItem,
  allDayLabel: string,
  locale: string,
): string => {
  if (event.isAllDay) return allDayLabel;
  const fmt = new Intl.DateTimeFormat(locale === "en" ? "en-US" : "vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  const start = fmt.format(new Date(event.startAt));
  return event.endAt
    ? `${start} – ${fmt.format(new Date(event.endAt))}`
    : start;
};

export const CalendarEventRow: React.FC<CalendarEventRowProps> = ({
  event,
  canUpdate = false,
  canDelete = false,
  onSelect,
  onEdit,
  onToggleComplete,
  onDelete,
}) => {
  const { t, locale } = useV2Translation();
  const color = CALENDAR_COLOR_STYLES[event.colorToken];

  return (
    <div
      data-testid={`calendar-event-item-${event.id}`}
      className="group relative flex items-start gap-2.5 rounded-lg border border-[color:var(--item-border-subtle,var(--border))] bg-surface/60 shadow-2xs hover:bg-surface-hover/70 p-2.5 transition-colors"
    >
      <div
        className={cn("w-1 self-stretch rounded-full shrink-0", color.bar)}
      />
      {canUpdate && (
        <V2Button
          type="button"
          variant="ghost"
          size="xs"
          onClick={() => onToggleComplete(event)}
          aria-label={
            event.isCompleted
              ? t("v2.calendarEvents.markIncomplete", "Bỏ hoàn thành")
              : t("v2.calendarEvents.markComplete", "Đánh dấu hoàn thành")
          }
          className="h-5 w-5 p-0 mt-0.5 shrink-0 text-muted-fg hover:text-primary"
        >
          <V2Icon
            icon={event.isCompleted ? CheckCircle2 : Circle}
            size={14}
            className={event.isCompleted ? "text-primary" : undefined}
          />
        </V2Button>
      )}

      <div
        role="button"
        tabIndex={0}
        onClick={() => onSelect(event)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") onSelect(event);
        }}
        className="min-w-0 flex-1 cursor-pointer text-left"
      >
        <V2Text
          as="div"
          variant="body-sm"
          weight="medium"
          className={cn(
            "truncate text-foreground",
            event.isCompleted && "line-through opacity-60",
          )}
        >
          {event.title}
        </V2Text>
        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-muted-fg">
          <V2Text
            as="span"
            variant="caption"
            className="text-[11px] text-muted-fg"
          >
            {formatTimeRange(
              event,
              t("v2.calendarEvents.allDay", "Cả ngày"),
              locale,
            )}
          </V2Text>
          {event.attachmentCount > 0 && (
            <V2Badge
              variant={V2BadgeVariant.SECONDARY}
              size={V2BadgeSize.XS}
              className="gap-1 px-1.5 py-0 text-[10px]"
            >
              <V2Icon icon={Paperclip} size={10} />
              <V2Text
                as="span"
                variant="caption"
                className="text-[10px] text-inherit"
              >
                {event.attachmentCount}
              </V2Text>
            </V2Badge>
          )}
          {event.createdByName && (
            <V2Text
              as="span"
              variant="caption"
              className="truncate max-w-[120px] text-[11px] text-muted-fg"
            >
              · {event.createdByName}
            </V2Text>
          )}
        </div>
      </div>

      {(canUpdate || canDelete) && (
        <div className="flex items-center gap-0.5 shrink-0 opacity-80 group-hover:opacity-100">
          {canUpdate && (
            <V2Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={() => onEdit(event)}
              aria-label={t("v2.calendarEvents.editBtn", "Chỉnh sửa")}
              className="h-6 w-6 p-0"
            >
              <V2Icon icon={Pencil} size={12} />
            </V2Button>
          )}
          {canDelete && (
            <V2Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={() => onDelete(event)}
              aria-label={t("v2.calendarEvents.deleteBtn", "Xóa")}
              className="h-6 w-6 p-0 text-destructive hover:text-destructive"
            >
              <V2Icon icon={Trash2} size={12} />
            </V2Button>
          )}
        </div>
      )}
    </div>
  );
};
