import * as React from "react";
import { CalendarPlus } from "lucide-react";
import { V2Button, V2Icon, V2Text } from "@/v2/shared/components/atoms";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { CalendarEventItem } from "../../../types/calendarEvent.type";
import { CalendarEventRow } from "./CalendarEventRow";

export interface CalendarEventListProps {
  selectedDate: Date;
  events: CalendarEventItem[];
  isLoading?: boolean;
  canCreate?: boolean;
  canUpdate?: boolean;
  canDelete?: boolean;
  onCreateClick: () => void;
  onSelectEvent: (event: CalendarEventItem) => void;
  onEditEvent: (event: CalendarEventItem) => void;
  onToggleComplete: (event: CalendarEventItem) => void;
  onDeleteEvent: (event: CalendarEventItem) => void;
}

export const CalendarEventList: React.FC<CalendarEventListProps> = ({
  selectedDate,
  events,
  isLoading,
  canCreate = false,
  canUpdate = false,
  canDelete = false,
  onCreateClick,
  onSelectEvent,
  onEditEvent,
  onToggleComplete,
  onDeleteEvent,
}) => {
  const { t, locale } = useV2Translation();
  const dateHeading = React.useMemo(
    () =>
      new Intl.DateTimeFormat(locale === "en" ? "en-US" : "vi-VN", {
        weekday: "long",
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      }).format(selectedDate),
    [selectedDate, locale],
  );

  return (
    <div className="flex flex-col h-full min-h-0">
      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[color:var(--item-border-subtle,var(--border))] shrink-0">
        <V2Text
          as="h4"
          variant="body-sm"
          weight="semibold"
          className="m-0 capitalize truncate text-foreground"
        >
          {dateHeading}
        </V2Text>
        {canCreate && (
          <V2Button
            type="button"
            size="xs"
            variant="default"
            onClick={onCreateClick}
            data-testid="calendar-create-event-btn"
            className="shrink-0 gap-1"
          >
            <V2Icon icon={CalendarPlus} size={13} aria-hidden="true" />
            <V2Text as="span" variant="caption" className="text-inherit">
              {t("v2.calendarEvents.createBtn", "Tạo sự kiện")}
            </V2Text>
          </V2Button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto py-2.5 space-y-2 custom-scrollbar min-h-0">
        {isLoading && (
          <V2Text
            variant="caption"
            className="text-muted-fg block py-6 text-center"
          >
            {t("v2.calendarEvents.loading", "Đang tải sự kiện...")}
          </V2Text>
        )}

        {!isLoading && events.length === 0 && (
          <div className="flex flex-col items-center justify-center py-8 text-center gap-2">
            <V2Text variant="caption" className="text-muted-fg">
              {t(
                "v2.calendarEvents.emptyDay",
                "Không có sự kiện nào trong ngày này",
              )}
            </V2Text>
          </div>
        )}

        {!isLoading &&
          events.map((ev) => (
            <CalendarEventRow
              key={ev.id}
              event={ev}
              canUpdate={canUpdate}
              canDelete={canDelete}
              onSelect={onSelectEvent}
              onEdit={onEditEvent}
              onToggleComplete={onToggleComplete}
              onDelete={onDeleteEvent}
            />
          ))}
      </div>
    </div>
  );
};
