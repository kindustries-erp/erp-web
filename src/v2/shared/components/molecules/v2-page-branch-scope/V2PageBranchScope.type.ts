import type * as React from "react";

export interface V2PageBranchScopeProps {
  /** Tài nguyên quyền của trang (ví dụ `invoices`). Trống: trang không khóa chi nhánh. */
  collection?: string;
  /** Hiện dải "Đang xem chi nhánh…" phía trên trang. Tắt khi trang tự hiện (Nhân sự). */
  banner?: boolean;
  children: React.ReactNode;
}

export interface V2PageBranchScopeBannerProps {
  label: string;
  /** Không truyền thì không có nút bỏ khóa (người bị giới hạn chi nhánh theo quyền). */
  onClear?: () => void;
  className?: string;
}
