import * as React from "react";
import {
  CalendarDays,
  V2Button,
  V2Icon,
  V2Text,
} from "@/v2/shared/components/atoms";
import { V2MonthSlot } from "@/v2/shared/components/molecules/v2-column-header-filter/V2ColumnHeaderFilter.month-slot";
import { dateTriggerClass } from "@/v2/shared/components/molecules/v2-date-picker";
import { V2DateSheet } from "@/v2/shared/components/molecules/v2-date-picker/V2DateSheet";
import { V2Popover } from "@/v2/shared/components/molecules/v2-popover";
import { useV2PopoverDismiss } from "@/v2/shared/hooks/useV2PopoverDismiss";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useViewport } from "@/v2/shared/hooks/useViewport";
import { cn } from "@/v2/shared/utils/cn";
import { v2MonthRange } from "@/v2/shared/utils/v2Period";
import type { V2MonthPickerProps } from "./V2MonthPicker.type";

/** Ô chọn một tháng, cùng lưới 12 tháng với bộ lọc Kỳ của bảng. */
export const V2MonthPicker: React.FC<V2MonthPickerProps> = ({
  value,
  onValueChange,
  disabled = false,
  className,
  "aria-label": ariaLabel,
}) => {
  const { t } = useV2Translation();
  const { isMobile } = useViewport();
  const [open, setOpen] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);
  useV2PopoverDismiss({
    open: !isMobile && open,
    onClose: () => setOpen(false),
    containerRef,
    panelSelector: "[data-v2-month-panel]",
  });

  const [year, month] = value.split("-");
  const label = t("v2.table.monthLabel", { month: `${month}/${year}` });
  const title = ariaLabel ?? t("v2.form.pickMonth", "Chọn tháng");

  const trigger = (
    <V2Button
      type="button"
      variant="outline"
      aria-label={`${title}: ${label}`}
      {...(isMobile ? { "aria-expanded": open } : {})}
      disabled={disabled}
      onClick={isMobile ? () => setOpen(true) : undefined}
      className={dateTriggerClass}
    >
      <V2Icon icon={CalendarDays} size={16} className="shrink-0 opacity-60" />
      <V2Text variant="body-sm" truncate>
        {label}
      </V2Text>
    </V2Button>
  );
  const panel = (
    <div data-v2-month-panel="" className={isMobile ? "w-full" : "w-64"}>
      <V2MonthSlot
        value={v2MonthRange(value)}
        clearable={false}
        onChange={(range) => {
          if (range?.from) onValueChange(range.from.slice(0, 7));
        }}
        onPicked={() => setOpen(false)}
      />
    </div>
  );

  return (
    <div ref={containerRef} className={cn("relative w-full", className)}>
      {isMobile ? (
        <>
          {trigger}
          <V2DateSheet open={open} onOpenChange={setOpen} title={title}>
            {panel}
          </V2DateSheet>
        </>
      ) : (
        <V2Popover
          trigger={trigger}
          open={open}
          onOpenChange={setOpen}
          align="start"
          arrow={false}
          glass={false}
          hideCloseButton
          title={title}
          className="w-auto max-w-none p-3"
          triggerClassName="w-full"
          content={panel}
        />
      )}
    </div>
  );
};
V2MonthPicker.displayName = "V2MonthPicker";
