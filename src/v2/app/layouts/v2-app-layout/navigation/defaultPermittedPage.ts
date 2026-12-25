import {
  hasV2Permission,
  type V2PermissionEntryLike,
} from "@/v2/shared/utils/v2PermissionCheck";
import type { PageKey } from "@/shared/types";
import { parseV2BranchNavId } from "@/v2/shared/types/v2-nav.type";
import { isAdminEmail } from "@/v2/shared/utils/v2AdminEmail";
import {
  V2_SHELL_SECTIONS,
  type V2ShellNavItemDef,
  type V2ShellSectionDef,
} from "./v2ShellNavigation.config";

export type PermissionEntryLike = V2PermissionEntryLike;

function findFirstPermittedItemId(
  items: V2ShellNavItemDef[],
  permissions: PermissionEntryLike[],
  isAdminEmail: boolean,
): string | null {
  for (const item of items) {
    if (item.adminOnly && !isAdminEmail) continue;
    if (item.personalOnly || item.landing || item.inbox) continue;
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
  const isAdmin = isAdminEmail(userEmail);
  for (const section of sections) {
    if (section.personalOnly) continue;
    const found = findFirstPermittedItemId(section.items, permissions, isAdmin);
    // Mục theo chi nhánh trỏ về trang gốc; trang tự khóa chi nhánh theo quyền.
    if (found) return (parseV2BranchNavId(found)?.page ?? found) as PageKey;
  }
  return "dashboard";
}

/**
 * Trang đích khi đăng nhập, mở `/` hoặc bấm logo: `"home"` nếu người dùng có ít nhất một trang
 * được phép, ngược lại `"dashboard"` (nghĩa là không có trang nào, hoặc chưa tải được quyền).
 */
export function resolveLandingPage(
  permissions: PermissionEntryLike[] = [],
  userEmail?: string | null,
  sections: V2ShellSectionDef[] = V2_SHELL_SECTIONS,
): PageKey {
  return resolveFirstPermittedPage(permissions, userEmail, sections) ===
    "dashboard"
    ? "dashboard"
    : "home";
}
