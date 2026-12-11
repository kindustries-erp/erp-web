import type { V2ErpResource } from "@/v2/shared/types";
import type { GarageCustomerApi } from "./api/garageCustomerApi.type";
import type { GarageCustomerKeys } from "./api/garageCustomerKeys";
import type { GarageCustomerFormValue } from "./domain/garageCustomer";

/** Cấu hình để một module ghép lõi họ garage-customers: API riêng, khóa cache, bảng, quyền và trường bắt buộc */
export interface GarageCustomerModuleConfig {
  api: GarageCustomerApi;
  keys: GarageCustomerKeys;
  /** Id bảng để lưu cấu hình cột của người dùng */
  tableId: string;
  /** Tên collection để kiểm tra quyền (read/create/update/delete) */
  permissionCollection: V2ErpResource;
  /** Trường bắt buộc, theo thứ tự hiển thị trên form */
  requiredFields: readonly (keyof GarageCustomerFormValue)[];
  /** Cột hiển thị theo từng chế độ xem hệ thống */
  viewVisibility: Record<string, Record<string, boolean>>;
}
