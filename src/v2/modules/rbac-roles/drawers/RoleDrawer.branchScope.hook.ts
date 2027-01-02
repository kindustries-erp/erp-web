import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import { v2BranchOptionsApi } from "@/v2/shared/api/v2BranchOptionsApi";
import type { RoleBranchScopeContextValue } from "../components/organisms/role-permissions-matrix/RoleBranchScopeContext";
import {
  applyRoleBranchScope,
  areRoleBranchScopesEqual,
  extractRoleBranchScope,
  hasUnscopedPermission,
  uniformRoleBranchScope,
  type RoleBranchScope,
} from "../domain/rules/roleBranchScope";

/** Chi nhánh được phép theo tài nguyên của vai trò đang sửa trong drawer. */
export function useRoleDrawerBranchScope(open: boolean) {
  const [scope, setScope] = React.useState<RoleBranchScope>({});
  const [initial, setInitial] = React.useState<RoleBranchScope>({});
  const branches = useQuery({
    queryKey: ["v2-branches", "options"],
    queryFn: v2BranchOptionsApi.listBranchOptions,
    staleTime: 5 * 60_000,
    enabled: open,
  });

  /** Nạp từ `conditions` của quyền đã lưu (khóa `resource|action`). */
  const load = React.useCallback((conditions: Record<string, unknown>) => {
    const next = extractRoleBranchScope(conditions);
    setScope(next);
    setInitial(next);
  }, []);
  const reset = React.useCallback(() => setScope(initial), [initial]);
  const onChange = React.useCallback(
    (resource: string, branchIds: string[]) =>
      setScope((prev) => ({ ...prev, [resource]: branchIds })),
    [],
  );
  /** Một phạm vi cho mọi tài nguyên dùng chung bảng, kể cả tài nguyên tick thêm sau đó. */
  const setAll = React.useCallback(
    (branchIds: string[]) => setScope(uniformRoleBranchScope(branchIds)),
    [],
  );
  const context = React.useMemo<RoleBranchScopeContextValue>(
    () => ({ scope, options: branches.data ?? [], onChange }),
    [scope, branches.data, onChange],
  );

  return {
    context,
    load,
    reset,
    setAll,
    /** Có quyền nào đang mở toàn công ty không. */
    isOpen: (list: { resource: string; action: string }[]) =>
      hasUnscopedPermission(list, scope),
    dirty: !areRoleBranchScopesEqual(scope, initial),
    apply: <T extends { resource: string; action: string }>(list: T[]) =>
      applyRoleBranchScope(list, scope),
  };
}
