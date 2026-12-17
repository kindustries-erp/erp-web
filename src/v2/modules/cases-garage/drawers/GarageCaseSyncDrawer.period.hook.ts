import * as React from "react";
import type { V2PeriodUnit } from "@/v2/shared/components/organisms/v2-period-picker";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  generateMonthOptions,
  generateQuarterOptions,
  generateWeekOptions,
  initMonth,
  initQuarter,
  initWeek,
  monthFirstDay,
  monthLastDay,
  quarterFirstDay,
  quarterLastDay,
  weekFirstDay,
  weekLastDay,
} from "@/v2/shared/utils/exportPeriod";
import { recentMonthsRange } from "./GarageCaseSyncDrawer.helper";

const RANGES = {
  week: { init: initWeek, from: weekFirstDay, to: weekLastDay },
  month: { init: initMonth, from: monthFirstDay, to: monthLastDay },
  quarter: { init: initQuarter, from: quarterFirstDay, to: quarterLastDay },
};

const shortDay = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;

/** Kỳ đồng bộ. Mặc định "Tùy chỉnh" với 6 tháng gần nhất, như màn V1. */
export function useGarageCaseSyncPeriod() {
  const { t } = useV2Translation();
  const [unit, setUnit] = React.useState<V2PeriodUnit>("custom");
  const [period, setPeriod] = React.useState("");
  const [initial] = React.useState(() => recentMonthsRange());
  const [dateFrom, setDateFrom] = React.useState(initial.from);
  const [dateTo, setDateTo] = React.useState(initial.to);

  const periodOptions = React.useMemo(() => {
    if (unit === "week") {
      return generateWeekOptions(12, new Date(), (week, year, from, to) =>
        t("v2.periodPicker.weekLabel", {
          defaultValue: "Tuần {{week}}/{{year}} ({{from}} - {{to}})",
          week,
          year,
          from: shortDay(from),
          to: shortDay(to),
        }),
      );
    }
    if (unit === "quarter") {
      return generateQuarterOptions(3, new Date(), (quarter, year) =>
        t("v2.exportExcel.condition.quarterLabel", {
          defaultValue: "Quý {{quarter}}/{{year}}",
          quarter,
          year,
        }),
      );
    }
    return generateMonthOptions(24, new Date(), (month, year) =>
      t("v2.exportExcel.condition.monthLabel", {
        defaultValue: "Tháng {{month}}/{{year}}",
        month,
        year,
      }),
    );
  }, [unit, t]);

  const apply = (nextUnit: V2PeriodUnit, value: string) => {
    setPeriod(value);
    if (nextUnit === "custom" || !value) return;
    setDateFrom(RANGES[nextUnit].from(value));
    setDateTo(RANGES[nextUnit].to(value));
  };

  return {
    unit,
    period,
    periodOptions,
    dateFrom,
    dateTo,
    setDateFrom,
    setDateTo,
    onUnitChange: (next: V2PeriodUnit) => {
      setUnit(next);
      apply(next, next === "custom" ? "" : RANGES[next].init());
    },
    onPeriodChange: (value: string) => apply(unit, value),
  };
}

export type GarageCaseSyncPeriodState = ReturnType<
  typeof useGarageCaseSyncPeriod
>;
