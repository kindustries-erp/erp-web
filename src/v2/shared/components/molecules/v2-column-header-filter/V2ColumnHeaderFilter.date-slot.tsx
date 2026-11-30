import * as React from "react";
import {
  V2Button,
  V2Divider,
  V2Stack,
  V2Text,
} from "@/v2/shared/components/atoms";
import { V2DatePicker } from "@/v2/shared/components/molecules/v2-date-picker";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { V2DateRange } from "@/v2/shared/types/v2-table";
import { cn } from "@/v2/shared/utils/cn";
import {
  V2_DATE_PRESETS,
  getDatePreset,
  getMatchingDatePreset,
} from "./V2ColumnHeaderFilter.date";

interface Props {
  value?: V2DateRange;
  onChange: (range: V2DateRange | null) => void;
}

const PRESET_ACTIVE_CLASS =
  "border-[color:color-mix(in_srgb,var(--primary)_45%,transparent)] bg-[color:color-mix(in_srgb,var(--primary)_12%,var(--surface))] font-medium text-primary hover:bg-[color:color-mix(in_srgb,var(--primary)_16%,var(--surface))] hover:text-primary";
const PRESET_INACTIVE_CLASS =
  "border-border bg-surface/60 font-normal text-foreground/85 hover:bg-surface-hover hover:text-foreground";

export const V2DateRangeSlot: React.FC<Props> = ({ value, onChange }) => {
  const { t } = useV2Translation();
  const activePreset = getMatchingDatePreset(value);
  const hasValue = Boolean(value?.from || value?.to);

  const update = (patch: Partial<V2DateRange>) => {
    const next = { ...value, ...patch };
    onChange(next.from || next.to ? next : null);
  };

  return (
    <V2Stack gap="xs" className="gap-2.5">
      <V2Stack gap="xs" className="gap-1.5">
        <div className="flex items-center justify-between gap-2">
          <V2Text
            variant="caption"
            className="text-[10px] font-semibold uppercase tracking-wide"
          >
            {t("v2.table.quickSelect", "Chọn nhanh")}
          </V2Text>
          {hasValue && (
            <V2Button
              variant="ghost"
              size="xs"
              className="h-5 px-1.5 text-[11px] font-medium text-muted-fg hover:bg-muted/50 hover:text-destructive"
              onClick={() => onChange(null)}
            >
              <V2Text as="span" variant="caption" color="inherit">
                {t("v2.table.clearFilter", "Xóa bộ lọc")}
              </V2Text>
            </V2Button>
          )}
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          {V2_DATE_PRESETS.map((preset) => {
            const isActive = activePreset === preset;
            return (
              <V2Button
                key={preset}
                variant="ghost"
                size="sm"
                data-active={isActive ? "true" : "false"}
                className={cn(
                  "h-7 w-full justify-center rounded-md border px-2 text-xs transition-colors",
                  isActive ? PRESET_ACTIVE_CLASS : PRESET_INACTIVE_CLASS,
                )}
                onClick={() => onChange(getDatePreset(preset))}
              >
                <V2Text as="span" variant="body-sm" color="inherit" truncate>
                  {t(`v2.table.presets.${preset}`, preset)}
                </V2Text>
              </V2Button>
            );
          })}
        </div>
      </V2Stack>

      <V2Divider orientation="horizontal" />

      <div className="grid grid-cols-2 gap-2">
        <V2Stack gap="xs" className="gap-1">
          <V2Text variant="caption">{t("v2.table.dateFrom", "Từ ngày")}</V2Text>
          <V2DatePicker
            value={value?.from ?? null}
            maxDate={value?.to}
            triggerClassName="text-xs px-2 gap-1.5 h-8 font-normal"
            placeholder={t("v2.form.pickDate", "Chọn ngày")}
            clearable
            onValueChange={(date) => update({ from: date || undefined })}
            aria-label={t("v2.table.dateFrom", "Từ ngày")}
          />
        </V2Stack>
        <V2Stack gap="xs" className="gap-1">
          <V2Text variant="caption">{t("v2.table.dateTo", "Đến ngày")}</V2Text>
          <V2DatePicker
            value={value?.to ?? null}
            minDate={value?.from}
            triggerClassName="text-xs px-2 gap-1.5 h-8 font-normal"
            placeholder={t("v2.form.pickDate", "Chọn ngày")}
            clearable
            onValueChange={(date) => update({ to: date || undefined })}
            aria-label={t("v2.table.dateTo", "Đến ngày")}
          />
        </V2Stack>
      </div>
    </V2Stack>
  );
};
