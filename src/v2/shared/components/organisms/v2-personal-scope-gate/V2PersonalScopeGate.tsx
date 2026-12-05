import * as React from "react";
import { useAuthStore } from "@/modules/auth/domain/authStore";
import { V2ForbiddenState } from "@/v2/shared/components/molecules/v2-forbidden-state";
import { useV2NavigationAction } from "@/v2/shared/context/V2NavigationActionContext";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { V2PersonalScopeGateProps } from "./V2PersonalScopeGate.type";

/**
 * V2PersonalScopeGate — Cổng bảo vệ không gian CÁ NHÂN trên UI.
 * Chặn mount children (tránh gọi API 403) khi đang đăng nhập hộ (`impersonation.active`).
 */
export const V2PersonalScopeGate: React.FC<V2PersonalScopeGateProps> = ({
  fallback,
  onGoHome,
  children,
}) => {
  const { t } = useV2Translation();
  const isImpersonating = useAuthStore((s) => Boolean(s.impersonation?.active));
  const { onGoHome: contextGoHome } = useV2NavigationAction();

  if (!isImpersonating) {
    return <>{children}</>;
  }

  if (fallback !== undefined) {
    return <>{fallback}</>;
  }

  const resolvedGoHome =
    onGoHome === null
      ? null
      : (onGoHome ??
        contextGoHome ??
        (typeof window !== "undefined" &&
        window.location.pathname.startsWith("/v2")
          ? () => {
              window.history.pushState(null, "", "/v2");
              window.dispatchEvent(new PopStateEvent("popstate"));
            }
          : undefined));

  return (
    <V2ForbiddenState
      title={t(
        "v2.personal.impersonationBlockedTitle",
        "Không gian cá nhân được bảo vệ",
      )}
      description={t(
        "v2.personal.impersonationBlockedDesc",
        "Dữ liệu cá nhân của người dùng được cách ly tuyệt đối và không khả dụng khi đang đăng nhập hộ.",
      )}
      onGoHome={resolvedGoHome}
    />
  );
};

V2PersonalScopeGate.displayName = "V2PersonalScopeGate";
