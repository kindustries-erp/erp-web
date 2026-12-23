import { formatNumber } from "@/v2/shared/utils/v2TableFormat";

/** Số trên B03: chi trình bày trong ngoặc, 0 để trống cho dễ đọc. */
export const formatB03Amount = (value: number): string => {
  if (!value) return "";
  const text = formatNumber(Math.abs(value));
  return value < 0 ? `(${text})` : text;
};

/** Năm chọn được: 5 năm gần nhất tính tới năm hiện tại. */
export const b03YearOptions = (current: number, count = 5): number[] =>
  Array.from({ length: count }, (_, i) => current - i);
