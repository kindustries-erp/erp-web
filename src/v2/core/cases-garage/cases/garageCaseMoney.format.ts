/** Tiền VND không số lẻ, ví dụ `1.200.000 ₫`; giá trị trống tính là 0. */
export function formatGarageMoney(value: unknown): string {
  return Number(value || 0).toLocaleString("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  });
}
