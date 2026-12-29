import type * as React from "react";

export interface V2PageBranchScopeProps {
  /** Tài nguyên quyền của trang (ví dụ `invoices`). Trống: trang không khóa chi nhánh. */
  collection?: string;
  /** Hiện dải "Đang xem chi nhánh…" phía trên trang. Tắt khi trang tự hiện (Nhân sự). */
  banner?: boolean;
  /** Người xem mở được bản toàn công ty của trang. Tắt thì không có nút bỏ khóa. Mặc định bật. */
  canViewCompany?: boolean;
  children: React.ReactNode;
}

export interface V2PageBranchScopeBannerProps {
  label: string;
  /** Không truyền thì không có nút bỏ khóa (người bị giới hạn chi nhánh theo quyền). */
  onClear?: () => void;
  /** Người được cấp nhiều chi nhánh: các chi nhánh để đổi ngay trên dải báo. */
  options?: { id: string; label: string }[];
  activeId?: string;
  onSelect?: (branchId: string) => void;
  className?: string;
}
