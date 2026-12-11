import * as React from "react";
import { useAuthStore } from "@/modules/auth/domain/authStore";
import { isAdminEmail } from "@/v2/shared/utils/v2AdminEmail";
import type { AdminOnlyRouteProps } from "./AdminOnlyRoute.type";

/** Trang chỉ dành cho tài khoản admin. Đây là chốt hiển thị; quyền API do server kiểm. */
export const AdminOnlyRoute: React.FC<AdminOnlyRouteProps> = ({
  children,
  fallback,
  devTestEmails = [],
}) => {
  const email = useAuthStore((s) => s.employee?.email || s.profile?.email);
  const isDevTester =
    import.meta.env.DEV && !!email && devTestEmails.includes(email);

  if (!isAdminEmail(email) && !isDevTester) return <>{fallback}</>;
  return <>{children}</>;
};

AdminOnlyRoute.displayName = "AdminOnlyRoute";
