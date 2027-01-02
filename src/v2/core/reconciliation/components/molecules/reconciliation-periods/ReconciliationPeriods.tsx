import * as React from "react";
import {
  V2Button,
  V2Combobox,
  V2DateRangePicker,
  V2MonthPicker,
  V2TabBar,
  V2TabBarVariant,
  V2Text,
} from "@/v2/shared/components";
import type { V2DateRange } from "@/v2/shared/types/v2-table";
import { currentV2Month } from "@/v2/shared/utils/v2MonthFilter";
import { v2PeriodOptions } from "@/v2/shared/utils/v2Period";
import {
  RECONCILIATION_PERIOD_UNITS,
  monthScope,
  quickPeriods,
  yearScope,
  type ReconciliationPeriodScope,
  type ReconciliationPeriodUnit,
} from "../../../domain/rules/reconciliationPeriod.rule";
import { useReconciliationText } from "../../../hooks/useReconciliationText";
import "../../../reconciliation.locale";

export interface ReconciliationPeriodsProps {
  onOpen: (scope: ReconciliationPeriodScope) => void;
}

/** Chọn kỳ đối soát: bấm một kỳ hay dùng là mở ngay, kỳ khác thì chọn tháng, năm hoặc khoảng ngày. */
export const ReconciliationPeriods: React.FC<ReconciliationPeriodsProps> = ({
  onOpen,
}) => {
  const text = useReconciliationText();
  const k = (key: string) => text(`drawer.${key}`);
  const now = currentV2Month();
  const [other, setOther] = React.useState(false);
  const [unit, setUnit] = React.useState<ReconciliationPeriodUnit>("month");
  const [month, setMonth] = React.useState(now);
  const [year, setYear] = React.useState(now.slice(0, 4));
  const [range, setRange] = React.useState<V2DateRange>({});
  const panelId = React.useId();

  const scopes: Record<
    ReconciliationPeriodUnit,
    ReconciliationPeriodScope | null
  > = {
    month: monthScope(month),
    year: yearScope(year),
    custom:
      range.from && range.to
        ? { dateFrom: range.from, dateTo: range.to }
        : null,
  };
  const chosen = scopes[unit];
  const card = "h-auto min-h-14 flex-col items-start gap-0.5 px-3 py-2";

  return (
    <div className="flex flex-col gap-2">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {quickPeriods(now).map(({ key, caption, scope }) => (
          <V2Button
            key={key}
            variant="outline"
            className={card}
            onClick={() => onOpen(scope)}
          >
            <V2Text as="span" variant="body-sm" weight="semibold">
              {k(key)}
            </V2Text>
            <V2Text as="span" variant="caption" color="muted">
              {caption}
            </V2Text>
          </V2Button>
        ))}
        <V2Button
          variant="outline"
          className={card}
          aria-expanded={other}
          aria-controls={panelId}
          onClick={() => setOther((open) => !open)}
        >
          <V2Text as="span" variant="body-sm" weight="semibold">
            {k("other")}
          </V2Text>
          <V2Text as="span" variant="caption" color="muted">
            {k("otherHint")}
          </V2Text>
        </V2Button>
      </div>
      {other && (
        <div
          id={panelId}
          className="flex flex-col gap-2 rounded-xl border border-border bg-muted/20 p-3 sm:flex-row sm:flex-wrap sm:items-center"
        >
          <div className="w-fit shrink-0">
            <V2TabBar
              variant={V2TabBarVariant.SUB}
              ariaLabel={k("unit")}
              activeTabKey={unit}
              onTabChange={(key) => setUnit(key as ReconciliationPeriodUnit)}
              tabs={RECONCILIATION_PERIOD_UNITS.map((key) => ({
                key,
                label: k(`units.${key}`),
              }))}
              className="pb-0"
            />
          </div>
          <div className="min-w-0 sm:min-w-52 sm:flex-1">
            {unit === "month" && (
              <V2MonthPicker
                aria-label={k("month")}
                value={month}
                onValueChange={setMonth}
              />
            )}
            {unit === "year" && (
              <V2Combobox
                aria-label={k("year")}
                searchable={false}
                value={year}
                options={v2PeriodOptions("year", (value) => value)}
                onValueChange={(value) => value && setYear(value)}
              />
            )}
            {unit === "custom" && (
              <V2DateRangePicker
                aria-label={k("range")}
                value={range}
                onValueChange={setRange}
              />
            )}
          </div>
          <V2Button
            className="min-h-11 sm:min-h-9"
            disabled={!chosen}
            onClick={() => chosen && onOpen(chosen)}
          >
            {k("open")}
          </V2Button>
        </div>
      )}
    </div>
  );
};
ReconciliationPeriods.displayName = "ReconciliationPeriods";
