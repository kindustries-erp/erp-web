import * as React from "react";
import { V2ForbiddenState } from "@/v2/shared/components/molecules/v2-forbidden-state";
import { useV2NavigationAction } from "@/v2/shared/context/V2NavigationActionContext";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import type { V2PermissionGateProps } from "./V2PermissionGate.type";

/**
 * V2PermissionGate — Cổng kiểm quyền cấp trang/khối chuẩn V2.
 * Khi thiếu quyền sẽ render `<V2ForbiddenState />` và không mount children (tránh bắn API 403).
 */
export const V2PermissionGate: React.FC<V2PermissionGateProps> = ({
  permission,
  fallback,
  onGoHome,
  children,
}) => {
  const allowed = useV2HasPermission(permission);
  const { onGoHome: contextGoHome } = useV2NavigationAction();

  if (allowed) {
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

  return <V2ForbiddenState onGoHome={resolvedGoHome} />;
};

V2PermissionGate.displayName = "V2PermissionGate";
