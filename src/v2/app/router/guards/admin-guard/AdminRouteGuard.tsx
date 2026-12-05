import * as React from "react";
import { useAuthStore } from "@/modules/auth/domain/authStore";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { V2ForbiddenState } from "@/v2/shared/components/molecules/v2-forbidden-state";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { isAdminEmail } from "@/v2/shared/utils/v2AdminEmail";
import type { AdminRouteGuardProps } from "./AdminRouteGuard.type";

export const AdminRouteGuard: React.FC<AdminRouteGuardProps> = ({
  children,
  fallback,
}) => {
  const { t } = useV2Translation();
  const profileEmail = useAuthStore((s) => s.profile?.email);
  const employeeEmail = useAuthStore((s) => s.employee?.email);
  const hasAdminPermission = useV2HasPermission({
    collection: V2ErpResource.ADMIN_USERS,
    action: V2ErpAction.READ,
  });

  const isSuperAdmin =
    isAdminEmail(profileEmail) || isAdminEmail(employeeEmail);
  const canAccessAdmin = isSuperAdmin || hasAdminPermission;

  if (canAccessAdmin) return <>{children}</>;
  if (fallback !== undefined) return <>{fallback}</>;

  const handleBackToOps = () => {
    if (typeof window !== "undefined") {
      window.history.pushState(null, "", "/v2");
      window.dispatchEvent(new PopStateEvent("popstate"));
    }
  };

  return (
    <V2ForbiddenState
      testId="admin-guard-forbidden"
      title={t("v2.guard.adminForbidden", "Khu vực giới hạn Quản trị")}
      description={t(
        "v2.guard.adminForbiddenHint",
        "Tài khoản của bạn không có thẩm quyền truy cập cổng quản trị. Vui lòng quay lại không gian nghiệp vụ.",
      )}
      actionLabel={t("v2.guard.backToOps", "Quay lại không gian làm việc")}
      onGoHome={handleBackToOps}
    />
  );
};

AdminRouteGuard.displayName = "AdminRouteGuard";
