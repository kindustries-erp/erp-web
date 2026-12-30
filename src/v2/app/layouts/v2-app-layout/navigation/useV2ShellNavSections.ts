import { useCallback, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuthStore } from "@/modules/auth/domain/authStore";
import type {
  V2SidebarItem,
  V2SidebarSectionData,
} from "@/v2/shared/components";
import {
  useV2PermissionChecker,
  type V2PermissionRequirement,
} from "@/v2/shared/hooks/useV2HasPermission";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { pickReadableResource } from "@/v2/shared/utils/v2PermissionCheck";
import { isAdminEmail } from "@/v2/shared/utils/v2AdminEmail";
import { restrictedV2BranchIds } from "@/v2/shared/utils/v2PageBranchScope";
import { v2BranchOptionsApi } from "@/v2/shared/api/v2BranchOptionsApi";
import {
  hasBranchRestrictedGrant,
  isBranchNavItemHidden,
} from "./branchNavVisibility";
import { resolveLandingPage } from "./defaultPermittedPage";
import {
  V2_SHELL_SECTIONS,
  type V2ShellNavItemDef,
} from "./v2ShellNavigation.config";

type TranslateFn = (key: string, fallback?: string) => string;
type CanFn = (req?: V2PermissionRequirement) => boolean;
type BranchRestrictedFn = (collection: string) => boolean;
type BranchItemHiddenFn = (def: V2ShellNavItemDef) => boolean;

function navItemLabel(
  def: V2ShellNavItemDef,
  t: TranslateFn,
  isAdminEmail: boolean,
): string {
  return isAdminEmail && def.adminLabelKey
    ? t(def.adminLabelKey, def.adminFallback)
    : t(def.labelKey, def.fallback);
}

function buildShellNavItems(
  defs: V2ShellNavItemDef[],
  t: TranslateFn,
  can: CanFn,
  isAdminEmail: boolean,
  isImpersonating: boolean,
  hasLanding: boolean,
  isBranchRestricted: BranchRestrictedFn,
  isBranchItemHidden: BranchItemHiddenFn,
): V2SidebarItem[] {
  const result: V2SidebarItem[] = [];
  for (const def of defs) {
    if (def.adminOnly && !isAdminEmail) continue;
    if (def.personalOnly && isImpersonating) continue;
    if (def.landing && !hasLanding) continue;
    if (def.children) {
      const children = buildShellNavItems(
        def.children,
        t,
        can,
        isAdminEmail,
        isImpersonating,
        hasLanding,
        isBranchRestricted,
        isBranchItemHidden,
      );
      if (children.length === 0) continue;
      const isV2 = Boolean(def.isV2 || def.id.endsWith("-v2"));
      result.push({
        id: def.id,
        label: navItemLabel(def, t, isAdminEmail),
        icon: def.icon,
        href: children[0]?.href ?? def.href,
        children,
        ...(isV2 ? { isV2: true } : {}),
      });
      continue;
    }
    if (!can(def.permission)) continue;
    if (isBranchItemHidden(def)) continue;
    if (def.hiddenWhen && can(def.hiddenWhen)) continue;
    if (
      def.hiddenWhenBranchRestricted &&
      isBranchRestricted(
        pickReadableResource([def.hiddenWhenBranchRestricted].flat(), can),
      )
    ) {
      continue;
    }
    const isV2 = Boolean(def.isV2 || def.id.endsWith("-v2"));
    result.push({
      id: def.id,
      label: navItemLabel(def, t, isAdminEmail),
      icon: def.icon,
      href: def.href,
      ...(isV2 ? { isV2: true } : {}),
    });
  }
  return result;
}

/**
 * Hook tạo danh sách section Sidebar V2 chuẩn cho Shell chính (`V2ShellLayout`),
 * dùng thuần tầng V2 (`useV2PermissionChecker`, `V2ErpResource`, `V2ErpAction`, `useV2Translation`).
 */
export function useV2ShellNavSections(): V2SidebarSectionData[] {
  const { t, locale } = useV2Translation();
  const can = useV2PermissionChecker();
  const employeeEmail = useAuthStore((s) => s.employee?.email);
  const isImpersonating = useAuthStore((s) => Boolean(s.impersonation?.active));
  const permissions = useAuthStore((s) => s.effectivePermissions);
  const isAdmin = isAdminEmail(employeeEmail);
  const hasLanding =
    resolveLandingPage(permissions ?? [], employeeEmail) === "home";

  const isBranchRestricted = useCallback(
    (collection: string) =>
      restrictedV2BranchIds(permissions ?? [], collection).length > 0,
    [permissions],
  );

  // Người bị giới hạn chi nhánh chỉ thấy mục của nhóm chi nhánh mình; người khác không cần tải danh sách.
  const branches = useQuery({
    queryKey: ["v2-branches", "scope-options"],
    queryFn: v2BranchOptionsApi.listBranchScopeOptions,
    staleTime: 5 * 60_000,
    enabled: hasBranchRestrictedGrant(permissions ?? []),
  });
  const isBranchItemHidden = useCallback(
    (def: V2ShellNavItemDef) =>
      isBranchNavItemHidden(def, permissions ?? [], branches.data),
    [permissions, branches.data],
  );

  return useMemo(() => {
    return V2_SHELL_SECTIONS.filter(
      (sec) => !(sec.personalOnly && isImpersonating),
    )
      .map((sec) => ({
        id: sec.id,
        label: sec.labelKey ? t(sec.labelKey, sec.fallback) : undefined,
        ...(sec.processGroup ? { processGroup: sec.processGroup } : {}),
        items: buildShellNavItems(
          sec.items,
          t,
          can,
          isAdmin,
          isImpersonating,
          hasLanding,
          isBranchRestricted,
          isBranchItemHidden,
        ),
      }))
      .filter((sec) => sec.items.length > 0);
  }, [
    t,
    locale,
    can,
    isAdmin,
    isImpersonating,
    hasLanding,
    isBranchRestricted,
    isBranchItemHidden,
  ]);
}
