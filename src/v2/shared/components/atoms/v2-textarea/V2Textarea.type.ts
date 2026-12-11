import type * as React from "react";

export interface V2TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  /** Trạng thái chỉ xem / chưa kích hoạt (readOnly, không focus ring, không cursor) */
  inactive?: boolean;
  /** Trạng thái lỗi */
  error?: boolean | string;
}
