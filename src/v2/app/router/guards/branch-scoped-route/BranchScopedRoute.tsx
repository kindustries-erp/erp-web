import * as React from "react";
import { useV2PageBranchScopeStore } from "@/v2/shared/stores/useV2PageBranchScopeStore";

export interface BranchScopedRouteProps {
  children: React.ReactNode;
  /** Hiện khi trang không khóa chi nhánh (ví dụ bản toàn công ty còn giới hạn cho admin). */
  fallback: React.ReactNode;
}

/**
 * Trang chỉ mở rộng rãi khi đang khóa một chi nhánh (mở từ nhóm đơn vị hoặc quyền giới hạn chi nhánh).
 * Đây là chốt hiển thị; quyền và phạm vi dữ liệu do server kiểm.
 */
export const BranchScopedRoute: React.FC<BranchScopedRouteProps> = ({
  children,
  fallback,
}) => {
  const scoped = useV2PageBranchScopeStore((s) => s.branchId !== null);
  return <>{scoped ? children : fallback}</>;
};

BranchScopedRoute.displayName = "BranchScopedRoute";
