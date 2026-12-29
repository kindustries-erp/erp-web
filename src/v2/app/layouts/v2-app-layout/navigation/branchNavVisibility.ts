import { parseV2BranchNavId } from "@/v2/shared/types/v2-nav.type";
import {
  resolveV2PageBranchScope,
  restrictedV2BranchIds,
  type V2BranchScopeOption,
} from "@/v2/shared/utils/v2PageBranchScope";
import type { V2PermissionRequirement } from "@/v2/shared/utils/v2PermissionCheck";

interface BranchGrantLike {
  collection: string;
  branchIds?: string[];
}

/**
 * Mục menu theo chi nhánh (`branch:<mã>:<trang>`) có bị ẩn với người dùng này không.
 * Người có quyền bị giới hạn chi nhánh chỉ thấy mục của chi nhánh mình được phép; người xem
 * toàn công ty thấy mọi nhóm. Chưa có danh sách chi nhánh thì ẩn (an toàn mặc định).
 */
export function isBranchNavItemHidden(
  item: { id: string; permission?: V2PermissionRequirement },
  permissions: readonly BranchGrantLike[],
  branches: readonly V2BranchScopeOption[] | undefined,
): boolean {
  const parsed = parseV2BranchNavId(item.id);
  if (!parsed || !item.permission) return false;
  const required = [item.permission].flat();
  const held = required.filter((req) =>
    permissions.some(
      (p) => p.collection === req.collection || p.collection === "*",
    ),
  );
  const scopes = held.map((req) =>
    restrictedV2BranchIds(permissions, req.collection),
  );
  // Có một quyền không giới hạn chi nhánh thì xem được mọi nhóm.
  if (!scopes.length || scopes.some((ids) => ids.length === 0)) return false;
  const branchId = resolveV2PageBranchScope(branches ?? [], parsed.branch)?.id;
  return !branchId || !scopes.some((ids) => ids.includes(branchId));
}

/** Người dùng có quyền nào bị giới hạn chi nhánh không (để biết có cần tải danh sách chi nhánh). */
export const hasBranchRestrictedGrant = (
  permissions: readonly BranchGrantLike[],
): boolean => permissions.some((p) => (p.branchIds?.length ?? 0) > 0);
