import { useMemo } from "react";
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
import {
  V2_SHELL_SECTIONS,
  type V2ShellNavItemDef,
} from "./v2ShellNavigation.config";

const ADMIN_EMAIL = "admin@liouni.com";

type TranslateFn = (key: string, fallback?: string) => string;
type CanFn = (req?: V2PermissionRequirement) => boolean;

function buildShellNavItems(
  defs: V2ShellNavItemDef[],
  t: TranslateFn,
  can: CanFn,
  isAdminEmail: boolean,
  isImpersonating: boolean,
): V2SidebarItem[] {
  const result: V2SidebarItem[] = [];
  for (const def of defs) {
    if (def.adminOnly && !isAdminEmail) continue;
    if (def.personalOnly && isImpersonating) continue;
    if (def.children) {
      const children = buildShellNavItems(
        def.children,
        t,
        can,
        isAdminEmail,
        isImpersonating,
      );
      if (children.length === 0) continue;
      result.push({
        id: def.id,
        label: t(def.labelKey, def.fallback),
        icon: def.icon,
        href: children[0]?.href ?? def.href,
        children,
      });
      continue;
    }
    if (!can(def.permission)) continue;
    result.push({
      id: def.id,
      label: t(def.labelKey, def.fallback),
      icon: def.icon,
      href: def.href,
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
  const isAdminEmail = employeeEmail === ADMIN_EMAIL;

  return useMemo(() => {
    return V2_SHELL_SECTIONS.filter(
      (sec) => !(sec.personalOnly && isImpersonating),
    )
      .map((sec) => ({
        id: sec.id,
        label: sec.labelKey ? t(sec.labelKey, sec.fallback) : undefined,
        items: buildShellNavItems(
          sec.items,
          t,
          can,
          isAdminEmail,
          isImpersonating,
        ),
      }))
      .filter((sec) => sec.items.length > 0);
  }, [t, locale, can, isAdminEmail, isImpersonating]);
}
