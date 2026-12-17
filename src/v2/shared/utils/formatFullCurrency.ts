const numberFormatter = new Intl.NumberFormat("vi-VN");

/** Tiền đủ số kèm ₫ (vd 1.234.567 ₫), dùng trong tooltip của chip để xem số chính xác. */
export function formatFullCurrency(val: number): string {
  return `${numberFormatter.format(val)} ₫`;
}
