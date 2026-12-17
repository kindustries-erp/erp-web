import * as React from "react";
import { CalendarClock } from "lucide-react";
import {
  X,
  V2Button,
  V2Icon,
  V2Stack,
  V2Text,
} from "@/v2/shared/components/atoms";
import { V2Popover } from "@/v2/shared/components/molecules/v2-popover";
import { useV2PopoverDismiss } from "@/v2/shared/hooks/useV2PopoverDismiss";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useViewport } from "@/v2/shared/hooks/useViewport";
import { cn } from "@/v2/shared/utils/cn";
import { V2Calendar, dateTriggerClass } from "../v2-date-picker/V2Calendar";
import { V2DateSheet } from "../v2-date-picker/V2DateSheet";
import {
  buildDisabledMatchers,
  formatDisplayDate,
  parseIsoDate,
  toIsoDate,
} from "../v2-date-picker/V2DatePicker.helper";
import { V2TimeColumn } from "../v2-time-picker/V2TimeColumns";
import {
  buildMinutes,
  formatTime,
  HOURS,
  isAfterMax,
  parseTime,
} from "../v2-time-picker/V2TimePicker.helper";
import {
  joinDateTime,
  minutesBefore,
  splitDateTime,
  toLocalDateTime,
} from "./V2DateTimePicker.helper";
import type { V2DateTimePickerProps } from "./V2DateTimePicker.type";

/**
 * Chọn ngày giờ trong 1 field duy nhất: click mở popover (desktop) / bottom sheet (mobile)
 * gồm lịch bên trái, vạch chia dọc ở giữa, cột giờ/phút bên phải.
 */
export const V2DateTimePicker: React.FC<V2DateTimePickerProps> = ({
  value,
  onValueChange,
  quickMinutesAgo,
  noFuture = false,
  clearable = false,
  disabled = false,
  className,
  "aria-label": ariaLabel,
  popoverAlign = "start",
}) => {
  const { t } = useV2Translation();
  const { isMobile } = useViewport();
  const [open, setOpen] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);

  useV2PopoverDismiss({
    open: !isMobile && open,
    onClose: () => setOpen(false),
    containerRef,
    panelSelector: "[data-v2-date-time-panel]",
  });

  const { date, time } = splitDateTime(value);
  const nowParts = splitDateTime(toLocalDateTime(new Date()));
  const today = nowParts.date;
  const nowTime = nowParts.time;
  const selectedDate = parseIsoDate(date || null);
  const parsedTime = parseTime(time);
  const maxTime = noFuture && (date || today) === today ? nowTime : undefined;
  const minutes = buildMinutes(1, parsedTime?.minute);
  const hint = t("v2.form.dateTime.placeholder", "Chọn ngày giờ");
  const hourLabel = t("v2.form.time.hour", "Giờ");
  const minuteLabel = t("v2.form.time.minute", "Phút");
  const canClear = clearable && Boolean(date) && !disabled;
  const display = date ? `${formatDisplayDate(date)} ${time || nowTime}` : hint;

  const quickLabel = (n: number) =>
    n === 0
      ? t("v2.form.dateTime.now", "Bây giờ")
      : n % 60 === 0
        ? t("v2.form.dateTime.hoursAgo", {
            defaultValue: "{{n}} giờ trước",
            n: n / 60,
          })
        : t("v2.form.dateTime.minutesAgo", {
            defaultValue: "{{n}} phút trước",
            n,
          });

  const pickHour = (hour: number) => {
    const base = parsedTime ?? { hour, minute: 0 };
    const next = formatTime({ hour, minute: base.minute });
    const clamped =
      maxTime && isAfterMax(hour, base.minute, maxTime) ? maxTime : next;
    onValueChange(joinDateTime(date || today, clamped, clamped));
  };

  const pickMinute = (minute: number) => {
    const hour = parsedTime?.hour ?? parseTime(nowTime)?.hour ?? 0;
    const next = formatTime({ hour, minute });
    onValueChange(joinDateTime(date || today, next, next));
  };

  const trigger = (
    <V2Button
      type="button"
      variant="outline"
      aria-label={ariaLabel ?? hint}
      {...(isMobile ? { "aria-expanded": open } : {})}
      disabled={disabled}
      onClick={isMobile ? () => !disabled && setOpen(true) : undefined}
      className={cn(dateTriggerClass, canClear && "pr-8")}
    >
      <V2Icon icon={CalendarClock} size={16} className="shrink-0 opacity-60" />
      <V2Text
        variant="body-sm"
        truncate
        color={date ? "default" : "muted"}
        className="tabular-nums"
      >
        {display}
      </V2Text>
    </V2Button>
  );

  const panel = (
    <div
      data-v2-date-time-panel=""
      className={cn(
        "flex gap-3",
        isMobile ? "flex-col items-stretch" : "flex-row items-stretch",
      )}
    >
      <div className={cn(isMobile && "flex justify-center")}>
        <V2Calendar
          mode="single"
          selected={selectedDate}
          defaultMonth={selectedDate}
          disabled={buildDisabledMatchers(
            undefined,
            noFuture ? today : undefined,
          )}
          onSelect={(d) =>
            onValueChange(joinDateTime(d ? toIsoDate(d) : "", time, nowTime))
          }
        />
      </div>
      <div
        aria-hidden="true"
        data-testid="v2-date-time-divider"
        className={cn(
          isMobile ? "h-px w-full bg-border" : "w-px self-stretch bg-border",
        )}
      />
      <div className={cn("flex gap-2", isMobile ? "w-full" : "w-32 shrink-0")}>
        <V2TimeColumn
          label={hourLabel}
          values={HOURS}
          selected={parsedTime?.hour}
          isDisabled={(h) => Boolean(maxTime && isAfterMax(h, 0, maxTime))}
          onPick={pickHour}
        />
        <V2TimeColumn
          label={minuteLabel}
          values={minutes}
          selected={parsedTime?.minute}
          isDisabled={(m) =>
            Boolean(maxTime && isAfterMax(parsedTime?.hour ?? 0, m, maxTime))
          }
          onPick={pickMinute}
        />
      </div>
    </div>
  );

  return (
    <V2Stack gap="xs" className={cn("w-full", className)}>
      <div ref={containerRef} className="relative w-full">
        {isMobile ? (
          <>
            {trigger}
            <V2DateSheet
              open={open}
              onOpenChange={setOpen}
              title={ariaLabel ?? hint}
            >
              {panel}
            </V2DateSheet>
          </>
        ) : (
          <V2Popover
            trigger={trigger}
            open={open}
            onOpenChange={setOpen}
            align={popoverAlign}
            arrow={false}
            glass={false}
            hideCloseButton
            title={ariaLabel ?? hint}
            className="w-auto p-3"
            triggerClassName="w-full"
            content={panel}
          />
        )}
        {canClear && (
          <V2Button
            variant="ghost"
            size="icon-xs"
            aria-label={t("v2.form.dateTime.clear", "Xóa ngày giờ")}
            className="absolute right-2 top-1/2 -translate-y-1/2 h-5 w-5 rounded p-0 text-muted-fg hover:text-foreground"
            onClick={() => onValueChange("")}
          >
            <V2Icon icon={X} size={14} />
          </V2Button>
        )}
      </div>
      {quickMinutesAgo?.length ? (
        <V2Stack className="flex-row flex-wrap gap-1.5">
          {quickMinutesAgo.map((n) => (
            <V2Button
              key={n}
              type="button"
              variant="outline"
              size="sm"
              className="min-h-11 md:min-h-8"
              disabled={disabled}
              onClick={() => onValueChange(minutesBefore(n))}
            >
              {quickLabel(n)}
            </V2Button>
          ))}
        </V2Stack>
      ) : null}
    </V2Stack>
  );
};
V2DateTimePicker.displayName = "V2DateTimePicker";
