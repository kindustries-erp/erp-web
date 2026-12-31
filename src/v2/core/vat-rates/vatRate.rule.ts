/** Các mức thuế suất VAT (%) hợp lệ; danh sách gốc duy nhất ở web, khớp `VAT_PERCENT_RATES` của erp-api. */
export const VAT_PERCENT_RATES = [0, 5, 8, 10] as const;

/** Mức thuế suất mặc định áp dụng từ `effectiveFrom` tới khi có mức sau. */
export interface VatRateSetting {
  id: string;
  rate: number;
  /** `yyyy-MM-dd` theo ngày Việt Nam. */
  effectiveFrom: string;
}

export enum VatRateStatus {
  CURRENT = "current",
  UPCOMING = "upcoming",
  PAST = "past",
}

type RateRow = Pick<VatRateSetting, "rate" | "effectiveFrom">;

const VN_OFFSET_MS = 7 * 60 * 60 * 1000;

/** Ngày Việt Nam `yyyy-MM-dd`; trống hoặc không đọc được thì là hôm nay. */
export function vnDay(at?: string | Date | null): string {
  const time = at ? new Date(at).getTime() : Date.now();
  return new Date((Number.isNaN(time) ? Date.now() : time) + VN_OFFSET_MS)
    .toISOString()
    .slice(0, 10);
}

/** Mức áp dụng vào `day`; ngày trước mọi mức thì lấy mức đầu tiên (cùng quy tắc `pickVatRate` của erp-api). */
export function findVatRateOn<T extends RateRow>(
  rates: readonly T[],
  day: string,
): T | null {
  const sorted = [...rates].sort((a, b) =>
    a.effectiveFrom < b.effectiveFrom ? 1 : -1,
  );
  return (
    sorted.find((r) => r.effectiveFrom <= day) ??
    sorted[sorted.length - 1] ??
    null
  );
}

/** Thuế suất mặc định (%) vào ngày của `at` (trống là hôm nay); chưa tải hoặc chưa cài thì `null`. */
export const resolveVatRate = (
  rates: readonly RateRow[] | undefined,
  at?: string | Date | null,
): number | null => findVatRateOn(rates ?? [], vnDay(at))?.rate ?? null;

export function vatRateStatus(
  row: VatRateSetting,
  rates: readonly VatRateSetting[],
  today = vnDay(),
): VatRateStatus {
  if (findVatRateOn(rates, today)?.id === row.id) return VatRateStatus.CURRENT;
  return row.effectiveFrom > today
    ? VatRateStatus.UPCOMING
    : VatRateStatus.PAST;
}
