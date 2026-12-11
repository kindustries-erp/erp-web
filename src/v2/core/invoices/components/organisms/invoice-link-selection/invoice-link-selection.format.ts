const DATE_FORMAT = new Intl.DateTimeFormat("vi-VN", {
  timeZone: "Asia/Ho_Chi_Minh",
});

/** Ngày chứng từ trong bảng chọn (GMT+7); không hợp lệ thì hiện "—" */
export function formatLinkDate(value?: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : DATE_FORMAT.format(date);
}

const MONEY_FORMAT = new Intl.NumberFormat("vi-VN");

/** Số tiền trong bảng chọn, không phần lẻ; thiếu thì hiện "—" */
export function formatLinkMoney(value?: number | null): string {
  return value === null || value === undefined || Number.isNaN(value)
    ? "—"
    : MONEY_FORMAT.format(Math.round(value));
}
