import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { V2PermissionGate } from "@/v2/shared/components";
import { auditLogsConfig } from "../auditLogs.config";
import { AuditLogsPage } from "./AuditLogsPage";

/** Trang Nhật ký hoạt động kèm cổng quyền `activity_logs:read` / `admin_users:read`; không đủ quyền thì không gọi API. */
export function AuditLogsGuarded() {
  return (
    <V2PermissionGate
      permission={[
        { collection: V2ErpResource.ACTIVITY_LOGS, action: V2ErpAction.READ },
        {
          collection: auditLogsConfig.permissionCollection,
          action: V2ErpAction.READ,
        },
      ]}
    >
      <AuditLogsPage />
    </V2PermissionGate>
  );
}
