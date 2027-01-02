import * as React from "react";
import { Building2 } from "lucide-react";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2EmptyState } from "@/v2/shared/components/molecules/v2-empty-state";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";

export interface V2PageBranchScopeInvalidProps {
  reason: "notFound" | "loadError";
  onRetry: () => void;
}

/** Thay cho trang khi `?branch=` không ứng với chi nhánh nào, hoặc chưa tải được danh sách chi nhánh. */
export const V2PageBranchScopeInvalid: React.FC<
  V2PageBranchScopeInvalidProps
> = ({ reason, onRetry }) => {
  const { t } = useV2Translation();
  return (
    <div role="alert" data-testid="v2-page-branch-scope-invalid">
      <V2EmptyState
        icon={<Building2 aria-hidden className="h-5 w-5" />}
        title={t(`v2.branchScope.${reason}`)}
        description={t(`v2.branchScope.${reason}Hint`)}
        action={
          reason === "loadError" ? (
            <V2Button size="sm" variant="outline" onClick={onRetry}>
              {t("v2.branchScope.retry")}
            </V2Button>
          ) : undefined
        }
      />
    </div>
  );
};
V2PageBranchScopeInvalid.displayName = "V2PageBranchScopeInvalid";
