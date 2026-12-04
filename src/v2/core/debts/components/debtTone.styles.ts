import type { DebtTone } from "../domain/rules/debtAging.rule";

/**
 * Lớp màu theo sắc thái rủi ro, dùng token theme (`up`, `warn`, `down`, `muted`) để khớp mọi theme.
 * Khóa tone giữ tên cũ (emerald, slate, orange, amber, rose) vì là khóa rule, không phải lớp màu.
 * `orange` (31–60 ngày) và `amber` (61–90 ngày) cùng token cảnh báo; thanh của `orange` nhạt hơn.
 */
export const DEBT_TONE_TEXT: Record<DebtTone, string> = {
  emerald: "text-up-fg",
  slate: "text-muted-fg",
  orange: "text-warn-fg",
  amber: "text-warn-fg",
  rose: "text-down-fg",
};

export const DEBT_TONE_BG: Record<DebtTone, string> = {
  emerald: "bg-up-bg",
  slate: "bg-surface",
  orange: "bg-warn-bg",
  amber: "bg-warn-bg",
  rose: "bg-down-bg",
};

export const DEBT_TONE_BAR: Record<DebtTone, string> = {
  emerald: "bg-up-fg",
  slate: "bg-muted-fg",
  orange: "bg-warn-fg opacity-60",
  amber: "bg-warn-fg",
  rose: "bg-down-fg",
};

/** Màu số chênh lệch: âm là đỏ (down), còn lại xanh (up). */
export const debtNetToneText = (value: number): string =>
  value < 0 ? "text-down-fg" : "text-up-fg";
