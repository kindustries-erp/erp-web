import * as React from "react";
import { useAuthStore } from "@/modules/auth/domain/authStore";
import {
  resolveLandingPage,
  V2_SHELL_SECTIONS,
} from "@/v2/app/layouts/v2-app-layout/navigation";
import { ErpHomePage } from "@/v2/modules/erp-home";
import { V2ForbiddenState } from "@/v2/shared/components/molecules/v2-forbidden-state";
import { isAdminEmail } from "@/v2/shared/utils/v2AdminEmail";

export interface ErpHomeProps {
  onNavigate: (pageId: string) => void;
}

/**
 * Ghép trang chủ với menu của shell và người đang đăng nhập.
 * Người không có trang nào được phép thấy 403, giống khi vào bằng `/`.
 */
export const ErpHome: React.FC<ErpHomeProps> = ({ onNavigate }) => {
  const isAdmin = useAuthStore((s) => isAdminEmail(s.employee?.email));
  const isImpersonating = useAuthStore((s) => Boolean(s.impersonation?.active));
  const isProfileLoaded = useAuthStore((s) => Boolean(s.employee));
  const hasAnyPage = useAuthStore(
    (s) =>
      resolveLandingPage(s.effectivePermissions ?? [], s.employee?.email) ===
      "home",
  );

  if (!hasAnyPage) {
    return isProfileLoaded ? <V2ForbiddenState onGoHome={null} /> : null;
  }
  return (
    <ErpHomePage
      sections={V2_SHELL_SECTIONS}
      isAdmin={isAdmin}
      isImpersonating={isImpersonating}
      onNavigate={onNavigate}
    />
  );
};
