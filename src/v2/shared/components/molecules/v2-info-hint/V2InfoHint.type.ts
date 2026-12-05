import type * as React from "react";

export interface V2InfoHintProps {
  /** Nội dung mô tả: desktop hiện khi hover/focus, mobile hiện khi chạm */
  content: React.ReactNode;
  /** Nhãn cho trình đọc màn hình của nút icon */
  ariaLabel: string;
  /** Tiêu đề panel trên mobile (bottom sheet) */
  title?: React.ReactNode;
  /** Kích thước icon (px), mặc định 14 */
  size?: number;
  /** ClassName cho nút icon */
  className?: string;
  "data-testid"?: string;
}
