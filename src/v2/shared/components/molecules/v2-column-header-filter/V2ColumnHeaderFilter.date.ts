import type { V2DateRange } from "@/v2/shared/types/v2-table";

export enum V2DatePreset {
  TODAY = "today",
  YESTERDAY = "yesterday",
  LAST_7 = "last7",
  LAST_30 = "last30",
  THIS_MONTH = "thisMonth",
  LAST_MONTH = "lastMonth",
}

export const V2_DATE_PRESETS: V2DatePreset[] = [
  V2DatePreset.TODAY,
  V2DatePreset.YESTERDAY,
  V2DatePreset.LAST_7,
  V2DatePreset.LAST_30,
  V2DatePreset.THIS_MONTH,
  V2DatePreset.LAST_MONTH,
];

/** Kiểu nút lựa chọn (chọn nhanh, tháng) trong popup lọc ngày */
export const V2_FILTER_CHOICE_ACTIVE_CLASS =
  "border-[color:color-mix(in_srgb,var(--primary)_45%,transparent)] bg-[color:color-mix(in_srgb,var(--primary)_12%,var(--surface))] font-medium text-primary hover:bg-[color:color-mix(in_srgb,var(--primary)_16%,var(--surface))] hover:text-primary";
export const V2_FILTER_CHOICE_INACTIVE_CLASS =
  "border-border bg-surface/60 font-normal text-foreground/85 hover:bg-surface-hover hover:text-foreground";

const pad = (value: number): string => String(value).padStart(2, "0");

export const toISODate = (date: Date): string =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

const shiftDays = (date: Date, days: number): Date => {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
};

export const getDatePreset = (
  preset: V2DatePreset,
  now: Date = new Date(),
): V2DateRange => {
  const to = toISODate(now);
  switch (preset) {
    case V2DatePreset.TODAY:
      return { from: to, to };
    case V2DatePreset.YESTERDAY: {
      const y = toISODate(shiftDays(now, -1));
      return { from: y, to: y };
    }
    case V2DatePreset.LAST_7:
      return { from: toISODate(shiftDays(now, -6)), to };
    case V2DatePreset.LAST_30:
      return { from: toISODate(shiftDays(now, -29)), to };
    case V2DatePreset.THIS_MONTH:
      return {
        from: toISODate(new Date(now.getFullYear(), now.getMonth(), 1)),
        to: toISODate(new Date(now.getFullYear(), now.getMonth() + 1, 0)),
      };
    case V2DatePreset.LAST_MONTH:
      return {
        from: toISODate(new Date(now.getFullYear(), now.getMonth() - 1, 1)),
        to: toISODate(new Date(now.getFullYear(), now.getMonth(), 0)),
      };
  }
};

export const getMatchingDatePreset = (
  value?: V2DateRange,
  now: Date = new Date(),
): V2DatePreset | null => {
  if (!value?.from || !value?.to) return null;
  return (
    V2_DATE_PRESETS.find((preset) => {
      const range = getDatePreset(preset, now);
      return range.from === value.from && range.to === value.to;
    }) ?? null
  );
};
