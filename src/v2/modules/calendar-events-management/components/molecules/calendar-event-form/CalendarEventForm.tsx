import * as React from "react";
import {
  V2Button,
  V2Input,
  V2Switch,
  V2Text,
  V2Textarea,
} from "@/v2/shared/components/atoms";
import { V2DatePicker } from "@/v2/shared/components/molecules/v2-date-picker";
import { V2TimePicker } from "@/v2/shared/components/molecules/v2-time-picker";
import { cn } from "@/v2/shared/utils/cn";
import {
  CALENDAR_COLOR_STYLES,
  CalendarEventColorToken,
  type CalendarEventItem,
  type CreateCalendarEventInput,
} from "../../../types/calendarEvent.type";
import { useCalendarEventForm } from "./CalendarEventForm.hook";
import { CalendarPendingFilesField } from "./CalendarPendingFilesField";

export interface CalendarEventFormProps {
  initialDate: Date;
  editingEvent?: CalendarEventItem | null;
  submitting?: boolean;
  onCancel: () => void;
  onSubmit: (input: CreateCalendarEventInput, pendingFiles: File[]) => void;
}

export const CalendarEventForm: React.FC<CalendarEventFormProps> = ({
  initialDate,
  editingEvent,
  submitting = false,
  onCancel,
  onSubmit,
}) => {
  const isEdit = Boolean(editingEvent);
  const f = useCalendarEventForm(initialDate, editingEvent, onSubmit);
  const { t } = f;

  return (
    <form
      onSubmit={f.handleSubmit}
      className="flex flex-col h-full min-h-0"
      data-testid="calendar-event-form"
    >
      <div className="pb-2 border-b border-[color:var(--item-border-subtle,var(--border))] shrink-0">
        <V2Text
          as="h4"
          variant="body-sm"
          weight="semibold"
          className="m-0 text-foreground"
        >
          {isEdit
            ? t("v2.calendarEvents.form.editTitle", "Cập nhật sự kiện")
            : t("v2.calendarEvents.form.createTitle", "Tạo sự kiện mới")}
        </V2Text>
      </div>

      <div className="flex-1 overflow-y-auto py-2.5 space-y-2.5 custom-scrollbar min-h-0 pr-0.5">
        <div className="space-y-1">
          <V2Text
            as="label"
            variant="caption"
            weight="medium"
            className="block"
          >
            {t("v2.calendarEvents.form.titleLabel", "Tiêu đề sự kiện")} *
          </V2Text>
          <V2Input
            value={f.title}
            onChange={(e) => {
              f.setTitle(e.target.value);
              if (f.titleError) f.setTitleError(null);
            }}
            placeholder={t(
              "v2.calendarEvents.form.titlePlaceholder",
              "VD: Họp giao ban toàn công ty",
            )}
            data-testid="calendar-event-title-input"
          />
          {f.titleError && (
            <V2Text variant="caption" className="text-destructive block">
              {f.titleError}
            </V2Text>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2 items-end">
          <div className="space-y-1">
            <V2Text
              as="label"
              variant="caption"
              weight="medium"
              className="block"
            >
              {t("v2.calendarEvents.form.dateLabel", "Ngày diễn ra")}
            </V2Text>
            <V2DatePicker
              value={f.dateStr}
              onValueChange={(next) => next && f.setDateStr(next)}
              aria-label={t("v2.calendarEvents.form.dateLabel", "Ngày diễn ra")}
            />
          </div>
          <div className="pb-1.5">
            <V2Switch
              checked={f.isAllDay}
              onCheckedChange={f.setIsAllDay}
              label={t("v2.calendarEvents.form.allDayLabel", "Sự kiện cả ngày")}
            />
          </div>
        </div>

        {!f.isAllDay && (
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <V2Text
                as="label"
                variant="caption"
                weight="medium"
                className="block"
              >
                {t("v2.calendarEvents.form.startTimeLabel", "Giờ bắt đầu")}
              </V2Text>
              <V2TimePicker
                value={f.startTime}
                onValueChange={f.setStartTime}
                aria-label={t(
                  "v2.calendarEvents.form.startTimeLabel",
                  "Giờ bắt đầu",
                )}
              />
            </div>
            <div className="space-y-1">
              <V2Text
                as="label"
                variant="caption"
                weight="medium"
                className="block"
              >
                {t("v2.calendarEvents.form.endTimeLabel", "Giờ kết thúc")}
              </V2Text>
              <V2TimePicker
                value={f.endTime}
                onValueChange={f.setEndTime}
                aria-label={t(
                  "v2.calendarEvents.form.endTimeLabel",
                  "Giờ kết thúc",
                )}
              />
            </div>
          </div>
        )}

        <div className="space-y-1">
          <V2Text as="div" variant="caption" weight="medium">
            {t("v2.calendarEvents.form.colorLabel", "Màu phân loại")}
          </V2Text>
          <div className="flex flex-wrap gap-1.5">
            {Object.values(CalendarEventColorToken).map((token) => (
              <V2Button
                key={token}
                type="button"
                size="xs"
                variant={f.colorToken === token ? "secondary" : "ghost"}
                onClick={() => f.setColorToken(token)}
                className={cn(
                  "h-6 px-2 gap-1.5 border",
                  f.colorToken === token
                    ? "border-primary"
                    : "border-[color:var(--item-border-subtle,var(--border))]",
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "w-2 h-2 rounded-full",
                    CALENDAR_COLOR_STYLES[token].dot,
                  )}
                />
                <V2Text
                  as="span"
                  variant="caption"
                  className="text-[11px] leading-none"
                >
                  {t(`v2.calendarEvents.colors.${token}`, token)}
                </V2Text>
              </V2Button>
            ))}
          </div>
        </div>

        <div className="space-y-1">
          <V2Text
            as="label"
            variant="caption"
            weight="medium"
            className="block"
          >
            {t("v2.calendarEvents.form.descriptionLabel", "Ghi chú / Nội dung")}
          </V2Text>
          <V2Textarea
            rows={2}
            value={f.description}
            onChange={(e) => f.setDescription(e.target.value)}
            placeholder={t(
              "v2.calendarEvents.form.descriptionPlaceholder",
              "Địa điểm, nội dung chuẩn bị...",
            )}
          />
        </div>

        {!isEdit && (
          <CalendarPendingFilesField
            files={f.pendingFiles}
            onAdd={(accepted) =>
              f.setPendingFiles((prev) => [...prev, ...accepted])
            }
            onRemove={(idx) =>
              f.setPendingFiles((prev) => prev.filter((_, i) => i !== idx))
            }
          />
        )}
      </div>

      <div className="flex items-center justify-end gap-2 pt-2.5 border-t border-[color:var(--item-border-subtle,var(--border))] shrink-0">
        <V2Button
          type="button"
          variant="outline"
          size="xs"
          onClick={onCancel}
          disabled={submitting}
        >
          {t("v2.calendarEvents.form.cancel", "Hủy")}
        </V2Button>
        <V2Button
          type="submit"
          variant="default"
          size="xs"
          disabled={submitting}
          data-testid="calendar-event-submit-btn"
        >
          {t("v2.calendarEvents.form.save", "Lưu sự kiện")}
        </V2Button>
      </div>
    </form>
  );
};
