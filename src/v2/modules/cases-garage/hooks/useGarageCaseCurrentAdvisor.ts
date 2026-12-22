import type { GarageCaseAdvisor } from "@/v2/core/cases-garage";
import { useAuthStore } from "@/modules/auth/domain/authStore";

/** Mã nhân viên giả của tài khoản chưa gắn nhân viên (xem `profileToEmployee`). */
const NO_EMPLOYEE_CODE = "—";

/**
 * Cố vấn mặc định của phiếu mới: người đang đăng nhập. Tài khoản chưa gắn nhân viên thì không có mã,
 * tên là tên hiển thị của tài khoản.
 */
export function useGarageCaseCurrentAdvisor(): GarageCaseAdvisor | null {
  const name = useAuthStore((s) => s.employee?.full_name ?? "");
  const code = useAuthStore((s) => s.employee?.employee_code ?? "");
  if (!name.trim()) return null;
  return { code: code === NO_EMPLOYEE_CODE ? "" : code, name };
}
