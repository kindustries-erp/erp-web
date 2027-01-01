import type * as React from "react";

export interface V2PanelProps {
  title?: string;
  /** Huy hiệu cạnh tiêu đề (số lượng, trạng thái) */
  badge?: React.ReactNode;
  /** Phần tử bên phải tiêu đề (bộ chuyển, nút) */
  extra?: React.ReactNode;
  children: React.ReactNode;
  /** Đổ bóng như `V2OverviewCard`; chỉ bật ở trang tổng quan, trong drawer để phẳng */
  elevated?: boolean;
  className?: string;
}
