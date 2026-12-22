import type { LucideIcon } from "lucide-react";

/** Nút trên một thẻ: mở trang (liên kết thật) hoặc bị khóa. */
export interface WorkflowCardAction {
  /** Đường dẫn của liên kết: dùng cho Ctrl+bấm, bấm chuột giữa, sao chép liên kết. */
  href?: string;
  /** Gọi khi bấm thường; Ctrl/Shift/Alt/Cmd + bấm để trình duyệt tự xử lý `href`. */
  onActivate?: () => void;
  /** Nhãn của nút mở trang, ví dụ "Mở Hóa đơn"; mặc định là tên thẻ. */
  openLabel?: string;
  /** Thẻ mờ, có khóa và không mở được trang. */
  locked?: boolean;
  /** Lý do khóa, hiện khi rê chuột và cho trình đọc màn hình. */
  lockedReason?: string;
  icon?: LucideIcon;
}

/** Theo id thẻ. Thẻ không có trong đây thì không có nút. */
export type WorkflowCardActions = Record<string, WorkflowCardAction>;
