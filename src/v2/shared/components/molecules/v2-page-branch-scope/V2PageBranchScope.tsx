import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useV2PageBranchScope } from "@/v2/shared/hooks/useV2PageBranchScope";
import { useV2PageBranchScopeStore } from "@/v2/shared/stores/useV2PageBranchScopeStore";
import type { V2PageBranchScopeProps } from "./V2PageBranchScope.type";
import { V2PageBranchScopeInvalid } from "./V2PageBranchScopeInvalid";
import { V2PageBranchScopeBanner } from "./V2PageBranchScopeBanner";

/**
 * Bọc một trang: áp chi nhánh của trang (từ `?branch=` hoặc từ quyền) vào `v2HttpClient` TRƯỚC khi
 * trang tải dữ liệu. Khi chi nhánh đổi, bỏ cache của các trang đã rời để không hiện nhầm dữ liệu
 * của phạm vi cũ (trang chi nhánh và trang kế toán tổng dùng chung query key).
 * `?branch=` không đọc được thì báo lỗi và không dựng trang, để không lỡ hiện số của toàn công ty.
 */
export const V2PageBranchScope: React.FC<V2PageBranchScopeProps> = ({
  collection,
  banner = true,
  canViewCompany = true,
  children,
}) => {
  const queryClient = useQueryClient();
  const { scope, pending, invalid, retry, locked, options, select, clear } =
    useV2PageBranchScope(collection);
  const applied = useV2PageBranchScopeStore((s) => s.branchId);
  const setBranchId = useV2PageBranchScopeStore((s) => s.setBranchId);
  const wantedId = scope?.id ?? null;
  const ready = !pending && applied === wantedId;

  React.useEffect(() => {
    if (pending || applied === wantedId) return;
    queryClient.removeQueries({ type: "inactive" });
    setBranchId(wantedId);
  }, [pending, applied, wantedId, queryClient, setBranchId]);

  if (invalid)
    return <V2PageBranchScopeInvalid reason={invalid} onRetry={retry} />;
  if (!ready) return null;
  if (!scope || !banner) return <>{children}</>;
  return (
    <div className="flex h-full min-h-0 flex-col">
      <V2PageBranchScopeBanner
        label={scope.label}
        onClear={locked || !canViewCompany ? undefined : clear}
        options={options}
        activeId={scope.id}
        onSelect={select}
      />
      <div className="min-h-0 flex-1">{children}</div>
    </div>
  );
};
