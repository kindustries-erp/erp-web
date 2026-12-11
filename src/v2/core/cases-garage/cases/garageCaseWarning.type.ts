/** Mã trong `dataWarnings`: 9 mã lưu khi chiếu phiếu; 6 mã cuối tính lúc đọc (2 theo cấn trừ, 4 theo phiếu thu chi). */
export const GARAGE_CASE_WARNING_CODES = [
  "NO_DETAIL",
  "HEADER_STALE",
  "SPLIT_MISMATCH",
  "REVENUE_MISMATCH",
  "COST_MISMATCH",
  "COST_MISSING",
  "COMMISSION_DUPLICATE",
  "COMMISSION_LEDGER_MISMATCH",
  "SUPPORT_PENDING",
  "SUSPECT_DUPLICATE_RECEIPT",
  "SUSPECT_PAYMENT_EQUALS_RECEIVABLE",
  "SUSPECT_VOUCHER_DUPLICATE",
  "SUSPECT_VOUCHER_PAYMENT_EQUALS_RECEIVABLE",
  "SUSPECT_VOUCHER_RECEIPT_OVER",
  "SUSPECT_VOUCHER_ON_CANCELLED_CASE",
] as const;
export type GarageCaseWarningCode = (typeof GARAGE_CASE_WARNING_CODES)[number];

/** Giá trị lọc thêm của `column_filters.dataWarnings`: có bất kỳ cảnh báo, hoặc không có. */
export const GARAGE_CASE_WARNING_FILTER_ANY = "ANY";
export const GARAGE_CASE_WARNING_FILTER_NONE = "NONE";
