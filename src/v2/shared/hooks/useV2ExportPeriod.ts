import * as React from "react";
import type { V2ExportMode } from "@/v2/shared/components/molecules/v2-export-condition-section";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  generateMonthOptions,
  generateQuarterOptions,
  generateYearOptions,
  initMonth,
  initQuarter,
  initYear,
  monthFirstDay,
  monthLastDay,
  quarterFirstDay,
  quarterLastDay,
  yearFirstDay,
  yearLastDay,
  type V2ExportPeriodType,
} from "@/v2/shared/utils/exportPeriod";

const RANGES = {
  month: { init: initMonth, from: monthFirstDay, to: monthLastDay },
  quarter: { init: initQuarter, from: quarterFirstDay, to: quarterLastDay },
  year: { init: initYear, from: yearFirstDay, to: yearLastDay },
};

type RangedType = keyof typeof RANGES;

const isRanged = (type: V2ExportPeriodType): type is RangedType =>
  type in RANGES;

/**
 * Chế độ xuất, kỳ (tháng / quý / năm / tùy chỉnh) và khoảng ngày cho `V2ExportConditionSection`.
 * Mặc định theo tháng hiện tại. Trả đúng tên prop của section để spread thẳng vào.
 */
export function useV2ExportPeriod() {
  const { t } = useV2Translation();
  const [exportMode, setExportMode] = React.useState<V2ExportMode>("by-period");
  const [periodType, setPeriodType] =
    React.useState<V2ExportPeriodType>("month");
  const [values, setValues] = React.useState(() => ({
    month: initMonth(),
    quarter: initQuarter(),
    year: initYear(),
  }));
  const [range, setRange] = React.useState(() => ({
    from: monthFirstDay(initMonth()),
    to: monthLastDay(initMonth()),
  }));

  const options = React.useMemo(
    () => ({
      month: generateMonthOptions(24, new Date(), (month, year) =>
        t("v2.exportExcel.condition.monthLabel", {
          defaultValue: "Tháng {{month}}/{{year}}",
          month,
          year,
        }),
      ),
      quarter: generateQuarterOptions(3, new Date(), (quarter, year) =>
        t("v2.exportExcel.condition.quarterLabel", {
          defaultValue: "Quý {{quarter}}/{{year}}",
          quarter,
          year,
        }),
      ),
      year: generateYearOptions(4, new Date(), (year) =>
        t("v2.exportExcel.condition.yearLabel", {
          defaultValue: "Năm {{year}}",
          year,
        }),
      ),
    }),
    [t],
  );

  const select = (type: RangedType, value: string) => {
    setValues((current) => ({ ...current, [type]: value }));
    if (value) {
      setRange({
        from: RANGES[type].from(value),
        to: RANGES[type].to(value),
      });
    }
  };

  return {
    exportMode,
    setExportMode,
    periodType,
    onPeriodTypeChange: (type: V2ExportPeriodType) => {
      setPeriodType(type);
      if (isRanged(type)) select(type, values[type] || RANGES[type].init());
    },
    period: values.month,
    onPeriodChange: (value: string) => select("month", value),
    periodOptions: options.month,
    quarter: values.quarter,
    onQuarterChange: (value: string) => select("quarter", value),
    quarterOptions: options.quarter,
    year: values.year,
    onYearChange: (value: string) => select("year", value),
    yearOptions: options.year,
    dateFrom: range.from,
    onDateFromChange: (from: string) =>
      setRange((current) => ({ ...current, from })),
    dateTo: range.to,
    onDateToChange: (to: string) => setRange((current) => ({ ...current, to })),
  };
}
