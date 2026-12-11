import * as React from "react";
import { Calendar as CalendarIcon } from "lucide-react";
import {
  V2Badge,
  V2BadgeSize,
  V2BadgeVariant,
  V2Button,
  V2Icon,
  V2Text,
} from "@/v2/shared/components/atoms";
import { V2ConfirmModal } from "@/v2/shared/components/molecules/v2-confirm-modal";
import { V2Calendar } from "@/v2/shared/components/molecules/v2-date-picker";
import { V2Popover } from "@/v2/shared/components/molecules/v2-popover";
import { CalendarEventDetail } from "../../molecules/calendar-event-detail";
import { CalendarEventForm } from "../../molecules/calendar-event-form";
import { CalendarEventList } from "../../molecules/calendar-event-list";
import { useCalendarPopoverWidget } from "./useCalendarPopoverWidget.hook";
import "../../../calendarEvents.locale";

export interface CalendarPopoverWidgetProps {
  trigger: React.ReactNode;
}

const CalendarPopoverBody: React.FC = () => {
  const s = useCalendarPopoverWidget();
  const { t } = s;

  return (
    <div
      className="flex flex-col sm:flex-row gap-3 sm:gap-4"
      data-testid="calendar-popover-widget"
    >
      <div className="sm:w-[258px] shrink-0 flex flex-col gap-2 sm:border-r sm:border-[color:var(--item-border-subtle,var(--border))] sm:pr-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <V2Icon
              icon={CalendarIcon}
              size={14}
              className="text-primary shrink-0"
            />
            <V2Text
              as="span"
              variant="body-sm"
              weight="semibold"
              className="truncate"
            >
              {t("v2.calendarEvents.widgetTitle", "Lịch sự kiện công ty")}
            </V2Text>
          </div>
          <V2Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={s.handleGoToday}
          >
            {t("v2.calendarEvents.today", "Hôm nay")}
          </V2Button>
        </div>

        <V2Calendar
          mode="single"
          selected={s.selectedDate}
          onSelect={s.handleSelectDate}
          month={s.visibleMonth}
          onMonthChange={s.setVisibleMonth}
          eventDates={s.eventDates}
        />

        <div className="flex items-center justify-between pt-1 border-t border-[color:var(--item-border-subtle,var(--border))]">
          <V2Badge variant={V2BadgeVariant.SECONDARY} size={V2BadgeSize.XS}>
            {t("v2.calendarEvents.monthSummary", {
              defaultValue: "{{count}} sự kiện trong tháng",
              count: s.events.length,
            })}
          </V2Badge>
        </div>
      </div>

      <div className="flex-1 min-w-0 h-[340px] sm:h-[360px] flex flex-col">
        {s.viewMode === "list" && (
          <CalendarEventList
            selectedDate={s.selectedDate}
            events={s.dayEvents}
            isLoading={s.isLoading}
            canCreate={s.canCreate}
            canUpdate={s.canUpdate}
            canDelete={s.canDelete}
            onCreateClick={() => {
              s.setEditingEvent(null);
              s.setViewMode("form");
            }}
            onSelectEvent={(ev) => {
              s.setActiveEventId(ev.id);
              s.setViewMode("detail");
            }}
            onEditEvent={(ev) => {
              s.setEditingEvent(ev);
              s.setViewMode("form");
            }}
            onToggleComplete={s.handleToggleComplete}
            onDeleteEvent={(ev) => s.setDeleteTarget(ev)}
          />
        )}

        {s.viewMode === "detail" && s.activeEvent && (
          <CalendarEventDetail
            event={s.activeEvent}
            canUpdate={s.canUpdate}
            canDelete={s.canDelete}
            onBack={() => s.setViewMode("list")}
            onEdit={(ev) => {
              s.setEditingEvent(ev);
              s.setViewMode("form");
            }}
            onDelete={(ev) => s.setDeleteTarget(ev)}
          />
        )}

        {s.viewMode === "form" && (
          <CalendarEventForm
            initialDate={s.selectedDate}
            editingEvent={s.editingEvent}
            submitting={s.isSubmitting}
            onCancel={() => {
              s.setEditingEvent(null);
              s.setViewMode(s.activeEvent ? "detail" : "list");
            }}
            onSubmit={s.handleSubmitForm}
          />
        )}
      </div>

      <V2ConfirmModal
        open={Boolean(s.deleteTarget)}
        title={t(
          "v2.calendarEvents.deleteConfirmTitle",
          "Xác nhận xóa sự kiện",
        )}
        message={t("v2.calendarEvents.deleteConfirmMessage", {
          defaultValue: 'Xóa sự kiện "{{title}}"?',
          title: s.deleteTarget?.title ?? "",
        })}
        variant="danger"
        isLoading={s.isDeleting}
        onConfirm={() => void s.handleConfirmDelete()}
        onCancel={() => s.setDeleteTarget(null)}
        onOpenChange={(nextOpen) => !nextOpen && s.setDeleteTarget(null)}
      />
    </div>
  );
};

export const CalendarPopoverWidget: React.FC<CalendarPopoverWidgetProps> = ({
  trigger,
}) => {
  const [open, setOpen] = React.useState(false);

  const handleInteractOutside = React.useCallback((event: Event) => {
    const target = event.target as HTMLElement | null;
    if (
      target?.closest?.(
        '[role="dialog"], [role="alertdialog"], [role="listbox"], [data-radix-popper-content-wrapper], [data-v2-standard-drawer], [data-v2-date-panel], [data-v2-time-panel]',
      )
    ) {
      event.preventDefault();
    }
  }, []);

  return (
    <V2Popover
      open={open}
      onOpenChange={setOpen}
      trigger={trigger}
      content={open ? <CalendarPopoverBody /> : null}
      side="top"
      align="end"
      sideOffset={10}
      hideCloseButton
      onInteractOutside={handleInteractOutside}
      className="max-w-none w-[700px] max-w-[calc(100vw-24px)] p-3.5"
    />
  );
};
