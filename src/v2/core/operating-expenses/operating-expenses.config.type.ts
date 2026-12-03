import type { OperatingExpenseApi } from "./api/operatingExpenseApi.type";
import type { OperatingExpenseKeys } from "./api/operatingExpenseKeys";

/** Cấu hình để một module ghép lõi họ operating-expenses: API riêng, khóa cache, bảng, quyền và trường bắt buộc */
export interface OperatingExpenseModuleConfig {
  api: OperatingExpenseApi;
  keys: OperatingExpenseKeys;
  /** Id bảng để lưu cấu hình cột của người dùng */
  tableId: string;
  /** Tên collection để kiểm tra quyền (create/update/delete) */
  permissionCollection: string;
  /** Trường bắt buộc, theo thứ tự hiển thị trên form */
  requiredFields: readonly string[];
  /** Cột hiển thị theo từng chế độ xem hệ thống */
  viewVisibility: Record<string, Record<string, boolean>>;
}
