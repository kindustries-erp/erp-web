import {
  resolveV2PageBranchScope,
  type V2BranchScopeOption,
  type V2PageBranchScope,
} from "@/v2/shared/utils/v2PageBranchScope";

/** Phạm vi chi nhánh của trang nhân sự dùng chung quy tắc `?branch=` của mọi trang dùng chung bảng. */
export type EmployeeBranchScopeOption = V2BranchScopeOption;
export type EmployeeBranchScope = V2PageBranchScope;
export const resolveEmployeeBranchScope = resolveV2PageBranchScope;
