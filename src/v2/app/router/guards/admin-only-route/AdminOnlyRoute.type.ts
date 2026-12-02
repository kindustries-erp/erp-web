import type * as React from "react";

export interface AdminOnlyRouteProps {
  children: React.ReactNode;
  /** Nội dung khi không được vào (thường là trang 404). */
  fallback: React.ReactNode;
  /** Tài khoản kiểm thử được vào thêm; chỉ có hiệu lực khi chạy dev. */
  devTestEmails?: readonly string[];
}
