import React from "react";
import { V2PermissionGate } from "@/v2/shared/components";
import { useViewport } from "@/v2/shared/hooks/useViewport";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { V2AdminDashboardPageDesktop } from "./V2AdminDashboardPage.desktop";
import { V2AdminDashboardPageMobile } from "./V2AdminDashboardPage.mobile";
import type { V2AdminDashboardPageProps } from "./V2AdminDashboardPage.type";

const V2AdminDashboardContent: React.FC<V2AdminDashboardPageProps> = (
  props,
) => {
  const { isMobile } = useViewport();
  return isMobile ? (
    <V2AdminDashboardPageMobile {...props} />
  ) : (
    <V2AdminDashboardPageDesktop {...props} />
  );
};

export const V2AdminDashboardPage: React.FC<V2AdminDashboardPageProps> = (
  props,
) => (
  <V2PermissionGate
    permission={{
      collection: V2ErpResource.DASHBOARD,
      action: V2ErpAction.READ,
    }}
  >
    <V2AdminDashboardContent {...props} />
  </V2PermissionGate>
);
