import { useCallback } from "react";
import { useAuthStore } from "@/modules/auth/domain/authStore";
import {
  hasV2Permission,
  type V2PermissionRequirement,
  type V2SinglePermissionRequirement,
} from "@/v2/shared/utils/v2PermissionCheck";

export {
  hasV2Permission,
  type V2PermissionRequirement,
  type V2SinglePermissionRequirement,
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
