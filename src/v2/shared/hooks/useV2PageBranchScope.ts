import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuthStore } from "@/modules/auth/domain/authStore";
import { v2BranchOptionsApi } from "@/v2/shared/api/v2BranchOptionsApi";
import {
  pickV2PageBranchId,
  resolveV2PageBranchScope,
  restrictedV2BranchIds,
  type V2PageBranchScope,
} from "@/v2/shared/utils/v2PageBranchScope";
import { useV2UrlParam } from "./useV2UrlParam";

export interface V2PageBranchScopeResult {
  /** Chi nhánh trang phải khóa; `null` là toàn công ty. */
  scope: V2PageBranchScope | null;
  /** Đang chờ danh sách chi nhánh để đọc `?branch=`. */
  pending: boolean;
  /** `?branch=` không dùng được: không có chi nhánh đó, hoặc chưa tải được danh sách. Trang phải dừng lại. */
  invalid: "notFound" | "loadError" | null;
  /** Tải lại danh sách chi nhánh. */
  retry: () => void;
  /** Người dùng bị giới hạn chi nhánh theo quyền: không bỏ khóa được. */
  locked: boolean;
  /** Các chi nhánh người dùng được cấp, khi quyền cho nhiều hơn một: để đổi chi nhánh tại chỗ. */
  options: V2PageBranchScope[];
  select: (branchId: string) => void;
  clear: () => void;
}

/**
 * Chi nhánh của trang dùng chung bảng: đọc `?branch=` (ví dụ `dao-tri` khi mở từ nhóm Đào Trí)
 * và phạm vi chi nhánh trong quyền trên `collection`. `collection` trống thì trang không khóa.
 */
export function useV2PageBranchScope(
  collection: string | undefined,
): V2PageBranchScopeResult {
  const [param, setParam] = useV2UrlParam("branch");
  const permissions = useAuthStore((s) => s.effectivePermissions);
  const allowed = React.useMemo(
    () => restrictedV2BranchIds(permissions ?? [], collection),
    [permissions, collection],
  );
  const wantsBranches = !!collection && (!!param || allowed.length > 0);
  const branches = useQuery({
    queryKey: ["v2-branches", "scope-options"],
    queryFn: v2BranchOptionsApi.listBranchScopeOptions,
    staleTime: 5 * 60_000,
    enabled: wantsBranches,
  });

  const scope = React.useMemo<V2PageBranchScope | null>(() => {
    if (!collection) return null;
    const list = branches.data ?? [];
    const fromUrl = resolveV2PageBranchScope(list, param);
    const id = pickV2PageBranchId(fromUrl?.id ?? null, allowed);
    if (!id) return null;
    return resolveV2PageBranchScope(list, id) ?? { id, label: "" };
  }, [collection, branches.data, param, allowed]);

  const options = React.useMemo<V2PageBranchScope[]>(() => {
    if (!collection || allowed.length < 2) return [];
    const list = branches.data ?? [];
    return allowed.flatMap((id) => resolveV2PageBranchScope(list, id) ?? []);
  }, [collection, allowed, branches.data]);

  const clear = React.useCallback(() => setParam(null), [setParam]);
  const select = React.useCallback(
    (branchId: string) => setParam(branchId),
    [setParam],
  );
  const pending = wantsBranches && !!param && branches.isPending;
  const unresolved = !!collection && !!param && !pending && !scope;
  return {
    scope,
    pending,
    invalid: !unresolved ? null : branches.isError ? "loadError" : "notFound",
    retry: () => void branches.refetch(),
    locked: allowed.length > 0,
    options,
    select,
    clear,
  };
}
