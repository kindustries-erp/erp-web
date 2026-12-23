import { formatNumber } from "@/v2/shared/utils/v2TableFormat";

/** Số trên báo cáo: âm trong ngoặc, 0 để trống cho dễ đọc. */
export const formatStatementAmount = (value: number | undefined): string => {
  if (!value) return "";
  const text = formatNumber(Math.abs(value));
  return value < 0 ? `(${text})` : text;
};

/** 5 năm gần nhất tính tới năm hiện tại. */
export const statementYearOptions = (current: number, count = 5): number[] =>
  Array.from({ length: count }, (_, i) => current - i);

const pad = (n: number) => String(n).padStart(2, "0");

/** Kỳ của bảng cân đối phát sinh: `month` 0 là cả năm, 1–12 là một tháng. */
export const periodRange = (
  year: number,
  month: number,
): { dateFrom: string; dateTo: string } => {
  if (!month) return { dateFrom: `${year}-01-01`, dateTo: `${year}-12-31` };
  const last = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return {
    dateFrom: `${year}-${pad(month)}-01`,
    dateTo: `${year}-${pad(month)}-${pad(last)}`,
  };
};

/** Dòng chênh lệch B01 (`DIFF`) khác 0 ở bất kỳ cột nào là bảng không cân. */
export const statementDiffOf = (
  rows: { code: string; months: number[]; opening?: number }[],
): boolean => {
  const diff = rows.find((r) => r.code === "DIFF");
  if (!diff) return false;
  return [diff.opening ?? 0, ...diff.months].some((v) => Math.abs(v) >= 0.5);
};
