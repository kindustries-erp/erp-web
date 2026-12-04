import {
  hasV2Permission,
  type V2PermissionEntryLike,
} from "@/v2/shared/utils/v2PermissionCheck";
import type { PageKey } from "@/shared/types";
import {
  V2_SHELL_SECTIONS,
  type V2ShellNavItemDef,
  type V2ShellSectionDef,
} from "./v2ShellNavigation.config";

const ADMIN_EMAIL = "admin@liouni.com";

export type PermissionEntryLike = V2PermissionEntryLike;

function findFirstPermittedItemId(
  items: V2ShellNavItemDef[],
  permissions: PermissionEntryLike[],
  isAdminEmail: boolean,
): string | null {
  for (const item of items) {
    if (item.adminOnly && !isAdminEmail) continue;
    if (item.personalOnly) continue;
    if (item.children) {
      const childId = findFirstPermittedItemId(
        item.children,
        permissions,
        isAdminEmail,
      );
      if (childId) return childId;
      continue;
    }
    if (hasV2Permission(permissions, item.permission)) {
      return item.id;
    }
  }
  return null;
}

/**
 * Tìm trang đầu tiên trên menu sidebar mà tài khoản được phân quyền.
 * Duyệt đúng thứ tự hiển thị của `V2_SHELL_SECTIONS`; fallback `"dashboard"` nếu không có quyền nào.
 */
export function resolveFirstPermittedPage(
  permissions: PermissionEntryLike[] = [],
  userEmail?: string | null,
  sections: V2ShellSectionDef[] = V2_SHELL_SECTIONS,
): PageKey {
  const isAdminEmail = userEmail === ADMIN_EMAIL;
  for (const section of sections) {
    if (section.personalOnly) continue;
    const found = findFirstPermittedItemId(
      section.items,
      permissions,
      isAdminEmail,
    );
    if (found) return found as PageKey;
  }
  return "dashboard";
}
