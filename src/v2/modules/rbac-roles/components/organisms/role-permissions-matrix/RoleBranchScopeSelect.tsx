import * as React from "react";
import { V2MultiSelect } from "@/v2/shared/components/molecules/v2-multi-select";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { BRANCH_SCOPED_RESOURCES } from "../../../domain/rules/roleBranchScope";
import { RoleBranchScopeContext } from "./RoleBranchScopeContext";

interface RoleBranchScopeSelectProps {
  resource: string;
  disabled: boolean;
}

/** Ô chọn chi nhánh được phép của một tài nguyên dùng chung bảng. Để trống là toàn công ty. */
export const RoleBranchScopeSelect: React.FC<RoleBranchScopeSelectProps> = ({
  resource,
  disabled,
}) => {
  const { t } = useV2Translation();
  const ctx = React.useContext(RoleBranchScopeContext);
  if (!ctx || !BRANCH_SCOPED_RESOURCES.has(resource)) return null;
  return (
    <div
      className="mt-1 max-w-[260px]"
      data-testid={`role-branch-scope-${resource}`}
    >
      <V2MultiSelect
        options={ctx.options}
        value={ctx.scope[resource] ?? []}
        onValueChange={(ids) => ctx.onChange(resource, ids)}
        placeholder={t("v2.rbacRoles.matrix.branchScopeAll")}
        aria-label={t("v2.rbacRoles.matrix.branchScopeLabel")}
        disabled={disabled}
        searchable={false}
        clearable
        maxDisplayTags={2}
      />
    </div>
  );
};
