import * as React from "react";
import type { V2BranchOption } from "@/v2/shared/api/v2BranchOptionsApi";
import type { RoleBranchScope } from "../../../domain/rules/roleBranchScope";

export interface RoleBranchScopeContextValue {
  scope: RoleBranchScope;
  options: V2BranchOption[];
  onChange: (resource: string, branchIds: string[]) => void;
}

/** Chi nhánh được phép của từng tài nguyên trên ma trận quyền; không có provider thì ẩn ô chọn. */
export const RoleBranchScopeContext =
  React.createContext<RoleBranchScopeContextValue | null>(null);
