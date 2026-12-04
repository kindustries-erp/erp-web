import type * as React from "react";

export interface V2PersonalScopeGateProps {
  /** Giao diện thay thế tùy chỉnh khi đang đăng nhập hộ */
  fallback?: React.ReactNode;
  /** Ghi đè hành động quay lại trang đầu; truyền `null` để ẩn nút */
  onGoHome?: (() => void) | null;
  children: React.ReactNode;
}
