import { useV2UiSettingsStore } from "@/v2/shared/stores/useV2UiSettingsStore";
import { getDateTimePartsInTimezone } from "@/v2/shared/utils/v2TimezoneHelper";

const DATE_ONLY = /^(\d{4})-(\d{2})-(\d{2})$/;

export interface V2DateParts {
  date: string;
  time?: string;
}

const pad = (value: number): string => String(value).padStart(2, "0");

export const formatDateTimeParts = (
  value: string | number | Date | null | undefined,
  timeZone?: string,
): V2DateParts | null => {
  if (value === null || value === undefined || value === "") return null;
  if (typeof value === "string") {
    const match = DATE_ONLY.exec(value.trim());
    if (match) return { date: `${match[3]}/${match[2]}/${match[1]}` };
  }
  const parsed = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(parsed.getTime())) return null;

  const activeTimezone = timeZone ?? useV2UiSettingsStore.getState().timezone;
  const parts = getDateTimePartsInTimezone(parsed, activeTimezone);
  const date = `${pad(parts.day)}/${pad(parts.month)}/${parts.year}`;
  const hasTime = parts.hour > 0 || parts.minute > 0 || parts.second > 0;
  return hasTime
    ? { date, time: `${pad(parts.hour)}:${pad(parts.minute)}` }
    : { date };
};
