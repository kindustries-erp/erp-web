import * as React from "react";
import { useV2UrlParam } from "@/v2/shared/hooks/useV2UrlParam";
import type { EmployeeBranchOptionDto } from "../api/dtos/employee.dto";
import { resolveEmployeeBranchScope } from "../domain/employeeBranchScope";

/**
 * Chi nhánh đang xem của trang nhân sự, đọc từ `?branch=` (ví dụ `PQ01` khi mở từ sơ đồ công ty).
 * Nhân viên là một bảng chung: nhập ở trang chi nhánh thì trang công ty thấy ngay và ngược lại.
 */
export function useEmployeeBranchScope(
  branches: readonly EmployeeBranchOptionDto[] | undefined,
) {
  const [param, setParam] = useV2UrlParam("branch");
  const scope = React.useMemo(
    () => resolveEmployeeBranchScope(branches ?? [], param),
    [branches, param],
  );
  const clear = React.useCallback(() => setParam(null), [setParam]);
  return { branchScope: scope, clearBranchScope: clear };
}
