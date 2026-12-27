export const V2_SYSTEM_TIMEZONE = "system";
export const V2_FALLBACK_TIMEZONE = "Asia/Ho_Chi_Minh";

const COMMON_TIMEZONES: readonly string[] = [
  "Asia/Ho_Chi_Minh",
  "Asia/Bangkok",
  "Asia/Singapore",
  "Asia/Tokyo",
  "Asia/Seoul",
  "Asia/Shanghai",
  "Asia/Dubai",
  "Europe/London",
  "Europe/Paris",
  "Europe/Berlin",
  "America/New_York",
  "America/Chicago",
  "America/Los_Angeles",
  "Australia/Sydney",
  "UTC",
];

export interface V2TimezoneOption {
  value: string;
  label: string;
  offset: string;
}

export interface V2FooterDateTimeParts {
  dateText: string;
  timeText: string;
  effectiveTimezone: string;
  offsetLabel: string;
  isSystem: boolean;
}

export function isValidTimezoneSetting(value: unknown): value is string {
  if (typeof value !== "string") return false;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 100) return false;
  if (trimmed === V2_SYSTEM_TIMEZONE) return true;
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: trimmed });
    return true;
  } catch {
    return false;
  }
}

export function getSystemTimezone(): string {
  try {
    const resolved = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (resolved && isValidTimezoneSetting(resolved)) {
      return resolved;
    }
  } catch {
    // Fallback when Intl resolvedOptions is unavailable
  }
  return V2_FALLBACK_TIMEZONE;
}

export function resolveEffectiveTimezone(configured?: string | null): string {
  if (!configured) return getSystemTimezone();
  const trimmed = configured.trim();
  if (
    !trimmed ||
    trimmed === V2_SYSTEM_TIMEZONE ||
    !isValidTimezoneSetting(trimmed)
  ) {
    return getSystemTimezone();
  }
  return trimmed;
}

export function formatUtcOffset(
  timeZone: string,
  date: Date = new Date(),
): string {
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone,
      timeZoneName: "shortOffset",
    }).formatToParts(date);
    const tzPart = parts.find((part) => part.type === "timeZoneName")?.value;
    if (tzPart) return tzPart;
  } catch {
    // Ignore invalid timezone
  }
  return "GMT";
}

export function getV2TimezoneOptions(
  referenceDate: Date = new Date(),
): V2TimezoneOption[] {
  const intlWithSupported = Intl as typeof Intl & {
    supportedValuesOf?: (key: "timeZone") => string[];
  };
  const supported =
    typeof intlWithSupported.supportedValuesOf === "function"
      ? intlWithSupported.supportedValuesOf("timeZone")
      : [];
  const merged = Array.from(new Set([...COMMON_TIMEZONES, ...supported]));

  return merged.map((tz) => {
    const offset = formatUtcOffset(tz, referenceDate);
    return {
      value: tz,
      offset,
      label: `${tz} (${offset})`,
    };
  });
}

export function formatV2FooterDateTime(
  date: Date,
  locale: "vi" | "en",
  configuredTimezone?: string | null,
): V2FooterDateTimeParts {
  const trimmed = configuredTimezone?.trim();
  const isSystem =
    !trimmed ||
    trimmed === V2_SYSTEM_TIMEZONE ||
    !isValidTimezoneSetting(trimmed);
  const effectiveTimezone = resolveEffectiveTimezone(configuredTimezone);
  const offsetLabel = formatUtcOffset(effectiveTimezone, date);
  const intlLocale = locale === "en" ? "en-US" : "vi-VN";

  const dateText = new Intl.DateTimeFormat(intlLocale, {
    timeZone: effectiveTimezone,
    weekday: "short",
    day: "2-digit",
    month: locale === "en" ? "short" : "2-digit",
    year: "numeric",
  }).format(date);

  const rawTime = new Intl.DateTimeFormat(intlLocale, {
    timeZone: effectiveTimezone,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(date);

  const timeText = rawTime.startsWith("24:")
    ? `00:${rawTime.slice(3)}`
    : rawTime;

  return {
    dateText,
    timeText,
    effectiveTimezone,
    offsetLabel,
    isSystem,
  };
}

export interface V2DateTimeWallClockParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
}

export function getDateTimePartsInTimezone(
  date: Date,
  configuredTimezone?: string | null,
): V2DateTimeWallClockParts {
  const effectiveTimezone = resolveEffectiveTimezone(configuredTimezone);
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: effectiveTimezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).formatToParts(date);

  const byType = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  const rawHour = Number(byType.hour ?? 0);
  return {
    year: Number(byType.year ?? date.getFullYear()),
    month: Number(byType.month ?? date.getMonth() + 1),
    day: Number(byType.day ?? date.getDate()),
    hour: rawHour === 24 ? 0 : rawHour,
    minute: Number(byType.minute ?? date.getMinutes()),
    second: Number(byType.second ?? date.getSeconds()),
  };
}

export function getZonedWallClockDate(
  date: Date = new Date(),
  configuredTimezone?: string | null,
): Date {
  const parts = getDateTimePartsInTimezone(date, configuredTimezone);
  return new Date(
    parts.year,
    parts.month - 1,
    parts.day,
    parts.hour,
    parts.minute,
    parts.second,
  );
}

/** Ngày hạch toán (`YYYY-MM-DD`, giờ Việt Nam) của một mốc thời gian; chuỗi chỉ có ngày thì giữ nguyên. */
export function toV2BusinessDay(value: string): string {
  if (!value.includes("T")) return value;
  return new Date(value).toLocaleDateString("sv-SE", {
    timeZone: V2_FALLBACK_TIMEZONE,
  });
}
