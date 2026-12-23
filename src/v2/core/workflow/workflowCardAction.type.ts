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

/** Tên cột hoặc tên lane bấm được: mở trang chi tiết của cột/lane đó. */
export interface WorkflowHeaderAction {
  /** Đường dẫn của liên kết: dùng cho Ctrl+bấm, bấm chuột giữa, sao chép liên kết. */
  href: string;
  /** Gọi khi bấm thường; bấm kèm phím để trình duyệt tự xử lý `href`. */
  onActivate?: () => void;
  /** Nhãn cho trình đọc màn hình và khi rê chuột, ví dụ "Xem quy trình Kế toán". */
  label?: string;
}

/** Theo id cột hoặc id lane. Không có trong đây thì tên là chữ thường, không bấm được. */
export type WorkflowHeaderActions = Record<string, WorkflowHeaderAction>;
