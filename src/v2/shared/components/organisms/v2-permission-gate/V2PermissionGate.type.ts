import type * as React from "react";
import type { V2PermissionRequirement } from "@/v2/shared/utils/v2PermissionCheck";

export interface V2PermissionGateProps {
  /** Yêu cầu quyền tối thiểu để render nội dung con */
  permission?: V2PermissionRequirement;
  /** Giao diện thay thế tùy chỉnh khi thiếu quyền */
  fallback?: React.ReactNode;
  /** Ghi đè hành động quay lại trang đầu; truyền `null` để ẩn nút */
  onGoHome?: (() => void) | null;
  children: React.ReactNode;
}
