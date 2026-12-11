import { V2ErpAction } from "@/v2/shared/types";
import { V2PermissionGate } from "@/v2/shared/components";
import { usersManagementConfig } from "../usersManagement.config";
import { UsersManagementPage } from "./UsersManagementPage";

/**
 * Trang Quản lý tài khoản kèm cổng quyền `admin_users:manage`, dùng khi mount ngoài router `/v2/*`
 * (shell V1 không có `PermissionGuard`). Không đủ quyền thì không render trang nên không gọi API.
 */
export function UsersManagementGuarded() {
  return (
    <V2PermissionGate
      permission={{
        collection: usersManagementConfig.permissionCollection,
        action: V2ErpAction.MANAGE,
      }}
    >
      <UsersManagementPage />
    </V2PermissionGate>
  );
}
