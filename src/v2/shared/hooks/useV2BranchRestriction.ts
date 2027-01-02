import { useCallback } from "react";
import { useAuthStore } from "@/modules/auth/domain/authStore";
import { restrictedV2BranchIds } from "@/v2/shared/utils/v2PageBranchScope";

/** Trả về hàm cho biết quyền trên `collection` có bị giới hạn theo chi nhánh không. */
export function useV2BranchRestriction(): (collection: string) => boolean {
  const permissions = useAuthStore((s) => s.effectivePermissions);
  return useCallback(
    (collection: string) =>
      restrictedV2BranchIds(permissions ?? [], collection).length > 0,
    [permissions],
  );
}
