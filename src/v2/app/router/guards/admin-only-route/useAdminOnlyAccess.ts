import { useAuthStore } from "@/modules/auth/domain/authStore";
import { isAdminEmail } from "@/v2/shared/utils/v2AdminEmail";

/**
 * Người đang đăng nhập có mở được trang chỉ dành cho admin không. `AdminOnlyRoute` và các nút dẫn tới
 * trang đó dùng chung hàm này để không hiện nút mà bấm vào bị chặn.
 * `devTestEmails` là tài khoản kiểm thử, chỉ có hiệu lực khi chạy dev.
 */
export function useAdminOnlyAccess(
  devTestEmails: readonly string[] = [],
): boolean {
  const email = useAuthStore((s) => s.employee?.email || s.profile?.email);
  const isDevTester =
    import.meta.env.DEV && !!email && devTestEmails.includes(email);
  return isAdminEmail(email) || isDevTester;
}
