/**
 * Lớp màu của bảng tính, bám token theme (`--border`, `--primary`, `--muted`).
 *
 * Tailwind 3 không sinh class kiểu `bg-primary/10` khi màu khai báo là `var(--…)`,
 * nên phần cần độ trong suốt dùng `color-mix` (giống `--item-bg-unread` trong v2-theme.css).
 */
export const SPREADSHEET_TONE = {
  /** Đường kẻ ô và header. */
  gridLine: "border-border",
  /** Header cột/số dòng thuộc vùng đang quét. */
  headerActive:
    "bg-[color:color-mix(in_srgb,var(--primary)_18%,var(--muted))] text-primary",
  /** Nền nhạt (ô tham chiếu, khung gợi ý). */
  subtleBg: "bg-[color:color-mix(in_srgb,var(--muted)_50%,transparent)]",
  /** Nền khi hover. */
  hoverBg: "hover:bg-[color:color-mix(in_srgb,var(--muted)_70%,transparent)]",
  /** Chip đang chọn (tab sheet). */
  activeChip:
    "border-[color:color-mix(in_srgb,var(--primary)_40%,transparent)] bg-[color:color-mix(in_srgb,var(--primary)_12%,transparent)] text-primary",
  /** Viền nhấn khi hover. */
  hoverBorder:
    "hover:border-[color:color-mix(in_srgb,var(--primary)_40%,transparent)]",
  /**
   * Nút toolbar đang bật (đậm, căn lề, lọc, cố định…): nền primary 16%, viền primary 45%, chữ primary.
   * Không dùng `variant="secondary"` vì `--secondary` chưa khai báo trong theme, rơi về `--muted` gần trùng nền.
   */
  toolActive:
    "border border-[color:color-mix(in_srgb,var(--primary)_45%,transparent)] bg-[color:color-mix(in_srgb,var(--primary)_16%,transparent)] text-primary hover:bg-[color:color-mix(in_srgb,var(--primary)_22%,transparent)] hover:text-primary",
  /** Nút toolbar ở trạng thái thường: viền trong suốt để không xê dịch khi bật. */
  toolIdle: "border border-transparent",
  /** Mục gợi ý hàm / tham số đang chọn: nền primary nhạt, chữ giữ màu thường. */
  assistActive:
    "bg-[color:color-mix(in_srgb,var(--primary)_14%,transparent)] text-foreground",
  /** Chữ nhấn trong gợi ý công thức (tên hàm, ví dụ). */
  formulaEmphasis: "font-mono text-primary",
  /** Tay kéo đổi độ rộng cột khi hover. */
  resizeHover:
    "hover:bg-[color:color-mix(in_srgb,var(--primary)_50%,transparent)]",
  /** Vạch báo chỗ thả khi kéo cột (trước / sau cột cuối) và kéo dòng (trên / dưới dòng cuối). */
  dropColBefore: "shadow-[inset_2px_0_0_var(--primary)]",
  dropColAfter: "shadow-[inset_-2px_0_0_var(--primary)]",
  dropRowBefore: "shadow-[inset_0_2px_0_var(--primary)]",
  dropRowAfter: "shadow-[inset_0_-2px_0_var(--primary)]",
  /** Dấu chỗ có dòng/cột ẩn ngay trước (đường đôi), double-click để hiện lại. */
  hiddenRowMark: "border-t-[3px] border-double border-t-primary",
  hiddenColMark: "border-l-[3px] border-double border-l-primary",
  /** Tam giác góc trên-phải của ô có ghi chú (như Excel). */
  noteMark:
    "pointer-events-none absolute right-0 top-0 h-0 w-0 border-l-[6px] border-t-[6px] border-l-transparent border-t-destructive",
} as const;

/** Hai mức bo góc của họ bảng tính: khung (panel, popover) và control (nút, ô nhập, chip). */
export const SPREADSHEET_RADIUS = {
  panel: "rounded-xl",
  control: "rounded-md",
} as const;

/** Màu viền vùng quét (box-shadow inset). */
export const SPREADSHEET_RANGE_EDGE_COLOR = "var(--primary)";

/** Lớp tô nền vùng quét, phủ lên cả ô đã có màu nền riêng (dùng làm `background-image`). */
export const SPREADSHEET_RANGE_TINT =
  "linear-gradient(color-mix(in srgb, var(--primary) 14%, transparent), color-mix(in srgb, var(--primary) 14%, transparent))";
