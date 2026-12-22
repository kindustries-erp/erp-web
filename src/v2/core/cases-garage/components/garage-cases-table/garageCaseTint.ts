/**
 * Nền cột thu chi của bảng phiếu. Cột tổng (Tổng phải thu, Tổng phải trả) dùng nền đậm; các cột khác trong
 * nhóm dùng cùng màu nhưng nhạt khoảng một nửa (`color-mix` với nền trong suốt, chạy được cả light và dark).
 */
export const RECEIVABLE_TINT = "bg-success-bg";
export const RECEIVABLE_SOFT_TINT =
  "bg-[color:color-mix(in_srgb,var(--approve-bg)_55%,transparent)]";
export const PAYABLE_TINT = "bg-warning-bg";
export const PAYABLE_SOFT_TINT =
  "bg-[color:color-mix(in_srgb,var(--warn-bg)_55%,transparent)]";
