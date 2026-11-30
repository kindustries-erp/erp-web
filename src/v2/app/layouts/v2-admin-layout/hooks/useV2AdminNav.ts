import * as React from "react";
import {
  resolveV2BreadcrumbsFromSections,
  type V2SidebarNavItem,
  type V2SidebarSectionData,
  type V2BreadcrumbItem,
} from "@/v2/shared/components";
import { useV2PermissionChecker } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { filterV2NavSections } from "@/v2/app/layouts/v2-app-layout/navigation";
import { getV2AdminNavigationSections } from "../navigation";
import type { V2AdminLayoutProps } from "../V2AdminLayout.type";

export type UseV2AdminNavProps = Pick<
  V2AdminLayoutProps,
  | "activeNavId"
  | "appName"
  | "tenantName"
  | "userName"
  | "branchName"
  | "sections"
  | "onNavigate"
>;

export function useV2AdminNav({
  activeNavId,
  appName,
  tenantName,
  userName,
  branchName,
  sections,
  onNavigate,
}: UseV2AdminNavProps = {}) {
  const { t, locale } = useV2Translation();
  const can = useV2PermissionChecker();

  const effectiveAppName = appName ?? t("v2.admin.app.name", "ERP Admin");
  const effectiveTenantName =
    tenantName ?? t("v2.admin.app.tenantName", "Enterprise Ecosystem");
  const effectiveUserName =
    userName ?? t("v2.sidebar.userFallback", "Quản trị viên");
  const effectiveBranchName =
    branchName ?? t("v2.topbar.mainBranch", "Chi nhánh chính");

  const dynamicSections: V2SidebarSectionData[] = React.useMemo(
    () => sections ?? filterV2NavSections(getV2AdminNavigationSections(t), can),
    [sections, t, locale, can],
  );

  const fallbackBreadcrumbs: V2BreadcrumbItem[] = React.useMemo(() => {
    if (activeNavId) {
      const resolved = resolveV2BreadcrumbsFromSections(
        dynamicSections,
        activeNavId,
        { onNavigate },
      );
      if (resolved.length > 0) return resolved;
    }
    return [{ label: t("v2.admin.nav.items.dashboard", "Tổng quan Quản trị") }];
  }, [dynamicSections, activeNavId, onNavigate, t, locale]);

  const handleNavigate = React.useCallback(
    (item: V2SidebarNavItem) => {
      onNavigate?.(item);
    },
    [onNavigate],
  );

  const handleMobileNavigate = React.useCallback(
    (item: { id: string; label?: string; href?: string; icon?: any }) => {
      onNavigate?.({
        id: item.id,
        label: item.label ?? item.id,
        href: item.href ?? `#${item.id}`,
        icon: item.icon,
      });
    },
    [onNavigate],
  );

  return {
    t,
    locale,
    effectiveAppName,
    effectiveTenantName,
    effectiveUserName,
    effectiveBranchName,
    dynamicSections,
    fallbackBreadcrumbs,
    handleNavigate,
    handleMobileNavigate,
  };
}
