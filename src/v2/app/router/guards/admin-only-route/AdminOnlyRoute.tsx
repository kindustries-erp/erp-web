import * as React from "react";
import type { AdminOnlyRouteProps } from "./AdminOnlyRoute.type";
import { useAdminOnlyAccess } from "./useAdminOnlyAccess";

/** Trang chỉ dành cho tài khoản admin. Đây là chốt hiển thị; quyền API do server kiểm. */
export const AdminOnlyRoute: React.FC<AdminOnlyRouteProps> = ({
  children,
  fallback,
  devTestEmails,
}) => <>{useAdminOnlyAccess(devTestEmails) ? children : fallback}</>;

AdminOnlyRoute.displayName = "AdminOnlyRoute";
