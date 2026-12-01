import { useCallback } from "react";
import { useAuthStore } from "@/modules/auth/domain/authStore";
import { V2ErpAction, type V2ErpResource } from "@/v2/shared/types";

export interface V2SinglePermissionRequirement {
  collection: V2ErpResource;
  /** Mặc định `V2ErpAction.READ` */
  action?: V2ErpAction;
}

/** Một yêu cầu đơn hoặc danh sách OR (thỏa ít nhất 1 quyền) */
export type V2PermissionRequirement =
  | V2SinglePermissionRequirement
  | V2SinglePermissionRequirement[];

interface PermissionLike {
  collection: string;
  actions: string[];
}

const matchesSinglePermission = (
  permissions: PermissionLike[],
  req: V2SinglePermissionRequirement,
): boolean => {
  const action = req.action ?? V2ErpAction.READ;
  return permissions.some(
    (p) =>
      (p.collection === req.collection || p.collection === "*") &&
      (p.actions?.includes(action) || p.actions?.includes("*")),
  );
};

/** Không có `requirement` nghĩa là không đòi quyền: luôn được phép */
export const hasV2Permission = (
  permissions: PermissionLike[] = [],
  requirement?: V2PermissionRequirement,
): boolean => {
  if (!requirement) return true;
  if (!Array.isArray(permissions)) return false;
  if (Array.isArray(requirement)) {
    if (requirement.length === 0) return true;
    return requirement.some((req) => matchesSinglePermission(permissions, req));
  }
  return matchesSinglePermission(permissions, requirement);
};

export function useV2HasPermission(
  requirement?: V2PermissionRequirement,
): boolean {
  const permissions = useAuthStore((s) => s.effectivePermissions) ?? [];
  return hasV2Permission(permissions, requirement);
}

/** Trả về hàm kiểm tra quyền, dùng khi cần lọc một danh sách (menu, tab) */
export function useV2PermissionChecker(): (
  requirement?: V2PermissionRequirement,
) => boolean {
  const permissions = useAuthStore((s) => s.effectivePermissions) ?? [];
  return useCallback(
    (requirement?: V2PermissionRequirement) =>
      hasV2Permission(permissions, requirement),
    [permissions],
  );
}
