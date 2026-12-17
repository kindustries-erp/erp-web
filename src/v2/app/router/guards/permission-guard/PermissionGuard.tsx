import * as React from "react";
import { V2PermissionGate } from "@/v2/shared/components/organisms/v2-permission-gate";
import type { PermissionGuardProps } from "./PermissionGuard.type";

export const PermissionGuard: React.FC<PermissionGuardProps> = ({
  permission,
  fallback,
  children,
}) => (
  <V2PermissionGate permission={permission} fallback={fallback}>
    {children}
  </V2PermissionGate>
);
PermissionGuard.displayName = "PermissionGuard";
