import * as React from "react";
import { V2FormField } from "@/v2/shared/components/molecules/v2-form-field";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import type { OpexPeriod } from "../../../domain/rules/opexPeriod.rule";

export interface OpexPeriodSelectProps {
  value: OpexPeriod | null;
  onChange: (value: OpexPeriod | null) => void;
  /** Năm đầu và cuối trong danh sách chọn (mặc định: năm nay −3 đến +3) */
  yearRange?: [number, number];
  /** Cho phép bỏ trống (ví dụ hạn lặp) */
  clearable?: boolean;
  disabled?: boolean;
  testId?: string;
  className?: string;
}

const MONTHS = Array.from({ length: 12 }, (_, i) => {
  const v = String(i + 1);
  return { value: v, label: v.padStart(2, "0") };
});

const defaultYears = (): [number, number] => {
  const y = new Date().getFullYear();
  return [y - 3, y + 3];
};

/** Chọn kỳ tháng/năm cho opex (không có month picker dùng chung). */
export const OpexPeriodSelect: React.FC<OpexPeriodSelectProps> = ({
  value,
  onChange,
  yearRange,
  clearable,
  disabled,
  testId = "opex-period-select",
  className,
}) => {
  const { t } = useV2Translation();
  const [from, to] = yearRange ?? defaultYears();
  const years = React.useMemo(
    () =>
      Array.from({ length: to - from + 1 }, (_, i) => {
        const v = String(from + i);
        return { value: v, label: v };
      }),
    [from, to],
  );
  const fallback = value ?? {
    year: new Date().getFullYear(),
    month: new Date().getMonth() + 1,
  };
  const update = (patch: Partial<OpexPeriod>, raw: string) => {
    if (!raw) return onChange(clearable ? null : fallback);
    onChange({ ...fallback, ...patch });
  };

  return (
    <div
      data-testid={testId}
      className={cn("grid grid-cols-2 gap-2", className)}
    >
      <V2FormField
        noWrapper
        type="select"
        value={value ? String(value.month) : ""}
        options={MONTHS}
        placeholder={t("v2.operatingExpenses.periodSelect.month", "Tháng")}
        clearable={clearable}
        disabled={disabled}
        onChange={(v: string) => update({ month: Number(v) }, v)}
      />
      <V2FormField
        noWrapper
        type="select"
        value={value ? String(value.year) : ""}
        options={years}
        placeholder={t("v2.operatingExpenses.periodSelect.year", "Năm")}
        clearable={clearable}
        disabled={disabled}
        onChange={(v: string) => update({ year: Number(v) }, v)}
      />
    </div>
  );
};
