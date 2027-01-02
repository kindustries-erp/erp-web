/**
 * Màu ô điền được và ô đã sửa, dùng chung cho lưới và dòng chú thích. Cột ghim nằm trên nội dung cuộn nên nền phải đặc:
 * màu nhạt trộn với nền trang, không dùng màu trong suốt.
 */
export const SHEET_TONE = {
  fill: "bg-[color-mix(in_srgb,var(--warn-fg)_10%,var(--surface))]",
  changed: "bg-[color-mix(in_srgb,var(--edited)_26%,var(--surface))]",
  plain: "bg-[var(--surface)]",
} as const;
