import type { DebtGroupApi } from "./api/debtGroupApi.type";
import type { DebtGroupKeys } from "./api/debtGroupKeys";
import type { DebtDirection } from "./domain/types/debtGroup.types";

/** Cấu hình để một module ghép lõi họ debts: API riêng, khóa cache, id bảng, quyền. */
export interface DebtGroupModuleConfig {
  api: DebtGroupApi;
  keys: DebtGroupKeys;
  /** Id bảng (lưu cấu hình cột của người dùng) theo chiều nợ */
  tableIds: Record<DebtDirection, string>;
  /** Tên collection để kiểm tra quyền đọc */
  permissionCollection: string;
}
