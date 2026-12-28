/** Cách viết số, phần trăm, số điện thoại trên các bản in của phiếu dịch vụ. */

/** Số có dấu phân cách hàng nghìn kiểu vi-VN; trống (null) thì để ô trống. */
export const formatPrintNumber = (value: number | null | undefined) =>
  value === null || value === undefined ? "" : value.toLocaleString("vi-VN");

/** Số kiểu mẫu báo giá Excel: phẩy ngăn nghìn, chấm thập phân (`1,000,000`, `1.3`); trống thì ô trống. */
export const formatQuotePrintNumber = (value: number | null | undefined) =>
  value === null || value === undefined ? "" : value.toLocaleString("en-US");

/** Phần trăm kiểu mẫu báo giá (`0%`, `8%`); trống thì ô trống. */
export const formatQuotePrintPercent = (value: number | null | undefined) =>
  value === null || value === undefined
    ? ""
    : `${formatQuotePrintNumber(value)}%`;

/**
 * SĐT kiểu trong nước như mẫu báo giá (`0912 345 678`) từ số lưu dạng `84xxxxxxxxx` hoặc `0xxxxxxxxx`;
 * số khác dạng di động (máy bàn, số nước ngoài) in nguyên văn.
 */
export function formatPrintDomesticPhone(stored: string | null | undefined) {
  const text = stored?.trim() ?? "";
  const match = text.replace(/[\s.-]/g, "").match(/^(?:\+?84|0)(\d{9})$/);
  if (!match) return text;
  const local = match[1];
  return `0${local.slice(0, 3)} ${local.slice(3, 6)} ${local.slice(6)}`;
}

/** Số 0 hoặc trống thì để ô trống (giá vốn, % chiết khấu chưa có). */
export const formatPrintNumberOrBlank = (value: number | null | undefined) =>
  value ? value.toLocaleString("vi-VN") : "";
