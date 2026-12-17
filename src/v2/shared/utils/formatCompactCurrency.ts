const numberFormatter = new Intl.NumberFormat("vi-VN");

/** Tiền rút gọn cho chip tab (tỷ, triệu, hoặc đủ số) để không tràn chữ. */
export function formatCompactCurrency(val: number): string {
  if (val >= 1_000_000_000) {
    const b = (val / 1_000_000_000).toFixed(2).replace(/\.?0+$/, "");
    return `${b} tỷ ₫`;
  }
  if (val >= 1_000_000) {
    const m = (val / 1_000_000).toFixed(2).replace(/\.?0+$/, "");
    return `${m}M ₫`;
  }
  return `${numberFormatter.format(val)} ₫`;
}
