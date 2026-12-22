import type * as React from "react";

export interface V2CheckboxRowProps {
  /** Đang tick hay không. */
  checked: boolean;
  /** Gọi khi bấm vào ô tick hoặc vào nhãn. */
  onToggle: () => void;
  /** Nội dung nhãn (thường là chữ). */
  children: React.ReactNode;
  /** Tên đọc cho ô tick; mặc định không đặt (nhãn đã gắn qua `htmlFor`). */
  ariaLabel?: string;
  disabled?: boolean;
  className?: string;
}
