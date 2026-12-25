import { useV2PageBranchScope } from "@/v2/shared/hooks/useV2PageBranchScope";
import { V2ErpResource } from "@/v2/shared/types";

/**
 * Chi nhánh đang xem của trang nhân sự: từ `?branch=` (ví dụ `PQ01` khi mở từ sơ đồ công ty) hoặc từ
 * quyền giới hạn chi nhánh, cùng quy tắc với lớp khóa chi nhánh bọc ngoài trang.
 * Nhân viên là một bảng chung: nhập ở trang chi nhánh thì trang công ty thấy ngay và ngược lại.
 * `branchScopeLocked`: quyền chỉ cho một số chi nhánh, không quay về toàn công ty được.
 */
export function useEmployeeBranchScope() {
  const { scope, locked, clear } = useV2PageBranchScope(
    V2ErpResource.EMPLOYEES,
  );
  return {
    branchScope: scope,
    branchScopeLocked: locked,
    clearBranchScope: clear,
  };
}
