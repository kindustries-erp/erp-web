/**
 * Màu trạng thái dùng chung cho toàn V2 (badge, thanh tiến trình, mục lục, chấm trạng thái).
 * Mọi màu lấy từ token của theme (`--primary`, `--approve-fg`, `--warn-fg`, `--destructive`, `--muted`)
 * nên tự đổi theo theme sáng/tối. Không viết cứng `emerald-*`, `amber-*`, `rose-*` ở component.
 *
 * Tailwind 3.4 không sinh class `/opacity` cho màu `var(--x)` (ví dụ `bg-primary/10` ra rỗng),
 * nên nền nhạt và viền dùng `color-mix` trên chính token. Chữ trên nền nhạt pha thêm `--foreground`
 * để đủ tương phản ở cả theme sáng lẫn tối.
 * Chuỗi class phải viết nguyên văn để Tailwind quét được, không ghép động.
 */
export enum V2Tone {
  PRIMARY = "primary",
  SUCCESS = "success",
  WARNING = "warning",
  DANGER = "danger",
  NEUTRAL = "neutral",
}

/** Nền nhạt + chữ + viền: badge, chip, vòng trạng thái. */
export const V2_TONE_SOFT_CLASS: Record<V2Tone, string> = {
  [V2Tone.PRIMARY]:
    "bg-[color-mix(in_srgb,var(--primary)_10%,transparent)] text-[color-mix(in_srgb,var(--primary)_85%,var(--foreground))] border-[color-mix(in_srgb,var(--primary)_22%,transparent)]",
  [V2Tone.SUCCESS]:
    "bg-[color-mix(in_srgb,var(--approve-fg)_14%,transparent)] text-[color-mix(in_srgb,var(--approve-fg)_78%,var(--foreground))] border-[color-mix(in_srgb,var(--approve-fg)_25%,transparent)]",
  [V2Tone.WARNING]:
    "bg-[color-mix(in_srgb,var(--warn-fg)_14%,transparent)] text-[color-mix(in_srgb,var(--warn-fg)_85%,var(--foreground))] border-[color-mix(in_srgb,var(--warn-fg)_25%,transparent)]",
  [V2Tone.DANGER]:
    "bg-[color-mix(in_srgb,var(--destructive)_12%,transparent)] text-[color-mix(in_srgb,var(--destructive)_80%,var(--foreground))] border-[color-mix(in_srgb,var(--destructive)_25%,transparent)]",
  [V2Tone.NEUTRAL]: "bg-muted text-muted-foreground border-border",
};

/** Nền đặc + chữ tương phản: vòng đang xem, dấu ✓, dấu lỗi. */
export const V2_TONE_SOLID_CLASS: Record<V2Tone, string> = {
  [V2Tone.PRIMARY]: "bg-primary text-primary-foreground",
  [V2Tone.SUCCESS]: "bg-approve-fg text-background",
  [V2Tone.WARNING]: "bg-warn-fg text-background",
  [V2Tone.DANGER]: "bg-destructive text-destructive-foreground",
  [V2Tone.NEUTRAL]: "bg-muted-foreground text-background",
};

/** Chỉ màu nền đặc: thanh tiến độ, vạch nối. */
export const V2_TONE_FILL_CLASS: Record<V2Tone, string> = {
  [V2Tone.PRIMARY]: "bg-primary",
  [V2Tone.SUCCESS]: "bg-approve-fg",
  [V2Tone.WARNING]: "bg-warn-fg",
  [V2Tone.DANGER]: "bg-destructive",
  [V2Tone.NEUTRAL]: "bg-muted-foreground",
};

/** Chỉ màu chữ (cũng là `currentColor` cho nét SVG). */
export const V2_TONE_TEXT_CLASS: Record<V2Tone, string> = {
  [V2Tone.PRIMARY]: "text-primary",
  [V2Tone.SUCCESS]: "text-approve-fg",
  [V2Tone.WARNING]: "text-warn-fg",
  [V2Tone.DANGER]: "text-destructive",
  [V2Tone.NEUTRAL]: "text-muted-foreground",
};
