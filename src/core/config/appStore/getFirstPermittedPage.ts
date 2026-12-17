import { useAuthStore } from "@/modules/auth/domain/authStore";
import type { PageKey } from "@/shared/types";
import { resolveFirstPermittedPage } from "@/v2/app/layouts/v2-app-layout/navigation/defaultPermittedPage";

/**
 * Lấy trang đầu tiên trên menu được phân quyền theo trạng thái hiện tại của `useAuthStore`.
 */
export function getFirstPermittedPage(): PageKey {
  if (typeof useAuthStore.getState !== "function") {
    return "dashboard";
  }
  const { effectivePermissions, employee, profile } = useAuthStore.getState();
  return resolveFirstPermittedPage(
    effectivePermissions ?? [],
    employee?.email ?? profile?.email,
  );
}
