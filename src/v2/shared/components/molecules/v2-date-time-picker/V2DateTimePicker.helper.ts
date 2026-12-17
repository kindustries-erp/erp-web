import { useV2UiSettingsStore } from "@/v2/shared/stores/useV2UiSettingsStore";
import { getDateTimePartsInTimezone } from "@/v2/shared/utils/v2TimezoneHelper";

const pad = (n: number) => String(n).padStart(2, "0");

/** Date → `yyyy-MM-ddTHH:mm` theo múi giờ cấu hình (mặc định múi giờ thiết bị/user). */
export const toLocalDateTime = (d: Date, timeZone?: string): string => {
  const parts = getDateTimePartsInTimezone(
    d,
    timeZone ?? useV2UiSettingsStore.getState().timezone,
  );
  return `${parts.year}-${pad(parts.month)}-${pad(parts.day)}T${pad(parts.hour)}:${pad(parts.minute)}`;
};

/** Tách `yyyy-MM-ddTHH:mm` thành ngày (`yyyy-MM-dd`) và giờ (`HH:mm`); rỗng thì cả hai rỗng. */
export function splitDateTime(value: string): { date: string; time: string } {
  const m = /^(\d{4}-\d{2}-\d{2})(?:T(\d{2}:\d{2}))?/.exec(value ?? "");
  return { date: m?.[1] ?? "", time: m?.[2] ?? "" };
}

/** Ghép ngày và giờ; thiếu ngày trả rỗng, thiếu giờ thì lấy `fallbackTime`. */
export function joinDateTime(
  date: string,
  time: string,
  fallbackTime: string,
): string {
  if (!date) return "";
  return `${date}T${time || fallbackTime}`;
}

/** Thời điểm cách hiện tại `minutes` phút về trước, dạng `yyyy-MM-ddTHH:mm`. */
export const minutesBefore = (
  minutes: number,
  now: Date = new Date(),
  timeZone?: string,
) => toLocalDateTime(new Date(now.getTime() - minutes * 60_000), timeZone);
