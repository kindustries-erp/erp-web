import type * as React from "react";

export interface V2KbdProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Các phần của tổ hợp phím, ví dụ ["Alt", "T"] hoặc ["⌥", "⇧", "T"] */
  keys: string[];
}
