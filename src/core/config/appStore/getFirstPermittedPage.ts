import { useAuthStore } from "@/modules/auth/domain/authStore";
import type { PageKey } from "@/shared/types";
import { resolveLandingPage } from "@/v2/app/layouts/v2-app-layout/navigation/defaultPermittedPage";

/**
 * Lấy trang đích mặc định (trang chủ; `"dashboard"` khi không có trang nào được phép) theo trạng thái hiện tại của `useAuthStore`.
 */
export function getFirstPermittedPage(): PageKey {
  if (typeof useAuthStore.getState !== "function") {
    return "dashboard";
  }
  const { effectivePermissions, employee, profile } = useAuthStore.getState();
  return resolveLandingPage(
    effectivePermissions ?? [],
    employee?.email ?? profile?.email,
  );
}
