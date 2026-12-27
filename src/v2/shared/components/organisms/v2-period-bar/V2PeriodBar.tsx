import * as React from "react";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2Combobox } from "@/v2/shared/components/molecules/v2-combobox";
import {
  V2TabBar,
  V2TabBarVariant,
} from "@/v2/shared/components/molecules/v2-tab-bar";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import {
  currentV2Period,
  v2PeriodOptions,
  v2PeriodUnit,
  type V2OverviewPeriodUnit,
} from "@/v2/shared/utils/v2Period";
import type { V2PeriodBarProps } from "./V2PeriodBar.type";

const UNITS: V2OverviewPeriodUnit[] = ["month", "quarter", "year"];

/** Thanh chọn kỳ của trang tổng quan: Tháng / Quý / Năm và kỳ cụ thể. */
export const V2PeriodBar: React.FC<V2PeriodBarProps> = ({
  value,
  onValueChange,
  note,
  now,
  className,
}) => {
  const { t } = useV2Translation();
  const unit = v2PeriodUnit(value) ?? "month";
  const label = (period: string) => {
    const year = period.slice(0, 4);
    if (unit === "year") return t("v2.periodBar.yearLabel", { year });
    if (unit === "quarter") {
      return t("v2.periodBar.quarterLabel", {
        quarter: period.slice(-1),
        year,
      });
    }
    return t("v2.periodBar.monthLabel", {
      month: Number(period.slice(5, 7)),
      year,
    });
  };

  return (
    <div
      className={cn("flex flex-wrap items-center gap-2 sm:gap-3", className)}
    >
      <V2TabBar
        variant={V2TabBarVariant.SUB}
        tabs={UNITS.map((key) => ({ key, label: t(`v2.periodBar.${key}`) }))}
        activeTabKey={unit}
        onTabChange={(key) =>
          onValueChange(currentV2Period(key as V2OverviewPeriodUnit, now))
        }
        ariaLabel={t("v2.periodBar.ariaLabel")}
        className="w-auto max-w-full pb-0 max-sm:[&_[role=tab]]:h-11 max-sm:[&_div:has(>[role=tab])]:h-auto"
      />
      <div className="min-w-[9.5rem] flex-1 max-sm:[&_button]:h-11 sm:w-44 sm:flex-none">
        <V2Combobox
          aria-label={t("v2.periodBar.select")}
          options={v2PeriodOptions(unit, label, now)}
          value={value}
          fallbackLabel={label(value)}
          onValueChange={(next) => next && onValueChange(next)}
          searchable={false}
        />
      </div>
      {note && (
        <V2Text variant="caption" color="muted" className="sm:ml-auto">
          {note}
        </V2Text>
      )}
    </div>
  );
};
V2PeriodBar.displayName = "V2PeriodBar";
