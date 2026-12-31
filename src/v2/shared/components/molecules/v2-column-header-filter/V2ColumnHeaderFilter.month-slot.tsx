import * as React from "react";
import {
  ChevronLeft,
  ChevronRight,
  V2Button,
  V2Icon,
  V2Text,
} from "@/v2/shared/components/atoms";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2UiSettingsStore } from "@/v2/shared/stores/useV2UiSettingsStore";
import type { V2DateRange } from "@/v2/shared/types/v2-table";
import { cn } from "@/v2/shared/utils/cn";
import { currentV2Period, v2MonthRange } from "@/v2/shared/utils/v2Period";
import { getZonedWallClockDate } from "@/v2/shared/utils/v2TimezoneHelper";
import {
  V2_FILTER_CHOICE_ACTIVE_CLASS,
  V2_FILTER_CHOICE_INACTIVE_CLASS,
  V2DatePreset,
} from "./V2ColumnHeaderFilter.date";

interface Props {
  value?: V2DateRange;
  onChange: (range: V2DateRange | null) => void;
  /** Gọi sau khi chọn một tháng (đóng popup) */
  onPicked?: () => void;
  /** Có nút xóa lọc khi đã chọn tháng */
  clearable?: boolean;
}

const MONTHS = Array.from({ length: 12 }, (_, index) => index + 1);

const monthKey = (year: number, month: number): string =>
  `${year}-${String(month).padStart(2, "0")}`;

/** Tháng `yyyy-MM` khi khoảng ngày đúng trọn một tháng, ngược lại null. */
const wholeMonthOf = (value?: V2DateRange): string | null => {
  const month = value?.from?.slice(0, 7);
  if (!month) return null;
  const range = v2MonthRange(month);
  return range.from === value?.from && range.to === value?.to ? month : null;
};

/** Chọn một tháng của một năm; khoảng ngày gửi đi luôn từ ngày 1 đến ngày cuối tháng. */
export const V2MonthSlot: React.FC<Props> = ({
  value,
  onChange,
  onPicked,
  clearable = true,
}) => {
  const { t } = useV2Translation();
  const timezone = useV2UiSettingsStore((state) => state.timezone);
  const current = currentV2Period(
    "month",
    getZonedWallClockDate(new Date(), timezone),
  );
  const [currentYear, currentMonth] = current.split("-").map(Number);
  const previous =
    currentMonth === 1
      ? monthKey(currentYear - 1, 12)
      : monthKey(currentYear, currentMonth - 1);
  const selected = wholeMonthOf(value);
  const valueYear = Number(value?.from?.slice(0, 4)) || currentYear;
  const [year, setYear] = React.useState(valueYear);
  React.useEffect(() => setYear(valueYear), [valueYear]);

  const choice = (month: string, label: string) => (
    <V2Button
      key={label}
      type="button"
      variant="ghost"
      size="sm"
      aria-pressed={selected === month}
      onClick={() => {
        onChange(v2MonthRange(month));
        onPicked?.();
      }}
      className={cn(
        "h-8 w-full justify-center rounded-md border px-1 text-xs transition-colors max-sm:h-11",
        selected === month
          ? V2_FILTER_CHOICE_ACTIVE_CLASS
          : V2_FILTER_CHOICE_INACTIVE_CLASS,
      )}
    >
      <V2Text as="span" variant="body-sm" color="inherit" truncate>
        {label}
      </V2Text>
    </V2Button>
  );
  const yearButton = (step: 1 | -1, label: string) => (
    <V2Button
      type="button"
      variant="ghost"
      size="icon-xs"
      aria-label={label}
      onClick={() => setYear(year + step)}
      className="h-8 w-8 max-sm:h-11 max-sm:w-11"
    >
      <V2Icon icon={step < 0 ? ChevronLeft : ChevronRight} size={16} />
    </V2Button>
  );

  return (
    <div className="flex flex-col gap-2">
      <div className="grid grid-cols-2 gap-1.5">
        {choice(current, t(`v2.table.presets.${V2DatePreset.THIS_MONTH}`))}
        {choice(previous, t(`v2.table.presets.${V2DatePreset.LAST_MONTH}`))}
      </div>
      <div className="flex items-center justify-between border-t border-border-light pt-2">
        {yearButton(-1, t("v2.table.previousYear"))}
        <V2Text
          as="span"
          variant="body-sm"
          weight="semibold"
          aria-live="polite"
        >
          {year}
        </V2Text>
        {yearButton(1, t("v2.table.nextYear"))}
      </div>
      <div className="grid grid-cols-3 gap-1.5">
        {MONTHS.map((month) =>
          choice(monthKey(year, month), t(`v2.table.monthNames.${month}`)),
        )}
      </div>
      {clearable && Boolean(value?.from || value?.to) && (
        <V2Button
          type="button"
          variant="ghost"
          size="xs"
          onClick={() => onChange(null)}
          className="h-7 self-end px-1.5 text-muted-fg hover:bg-muted/50 hover:text-destructive max-sm:h-11"
        >
          <V2Text as="span" variant="caption" color="inherit">
            {t("v2.table.clearFilter")}
          </V2Text>
        </V2Button>
      )}
    </div>
  );
};
