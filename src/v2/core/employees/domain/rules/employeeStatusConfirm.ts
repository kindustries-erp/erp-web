import type { EmployeeRecord } from "../employee";

type Translate = (key: string, fallback?: string) => string;

/**
 * Câu hỏi xác nhận đổi trạng thái nhân viên. Chuyển sang nghỉ việc mà còn tài khoản liên kết thì báo
 * tài khoản sẽ bị khóa và đăng xuất ngay (API tự khóa; đi làm lại không tự mở).
 */
export function employeeStatusConfirmMessage(
  t: Translate,
  record: Pick<EmployeeRecord, "linkedUser">,
  activating: boolean,
): string {
  if (activating) {
    return t(
      "v2.employees.status.confirmActivate",
      "Chuyển nhân viên này sang đang làm?",
    );
  }
  if (record.linkedUser) {
    return t(
      "v2.employees.status.confirmDeactivateLinked",
      "Chuyển nhân viên này sang nghỉ việc? Tài khoản đăng nhập liên kết sẽ bị khóa và đăng xuất ngay.",
    );
  }
  return t(
    "v2.employees.status.confirmDeactivate",
    "Chuyển nhân viên này sang nghỉ việc?",
  );
}
