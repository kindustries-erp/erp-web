import { V2ErpAction, V2ErpResource } from "@/v2/shared/types/v2-rbac";
import type { V2PermissionRequirement } from "@/v2/shared/utils/v2PermissionCheck";

/**
 * Có một trong các quyền này thì thấy hộp duyệt (mảng = HOẶC). Khớp quyền duyệt
 * của từng nguồn ở erp-api; API vẫn tự lọc theo quyền nên đây chỉ để ẩn hiện lối vào.
 */
export const APPROVAL_INBOX_PERMISSIONS: V2PermissionRequirement = [
  {
    collection: V2ErpResource.GARAGE_PROCUREMENT_REQUESTS,
    action: V2ErpAction.APPROVE,
  },
  {
    collection: V2ErpResource.GARAGE_PROCUREMENT_ORDERS,
    action: V2ErpAction.APPROVE,
  },
  { collection: V2ErpResource.JOURNAL_ENTRIES, action: V2ErpAction.APPROVE },
  { collection: V2ErpResource.GARAGE_CASHFLOW, action: V2ErpAction.UPDATE },
];
