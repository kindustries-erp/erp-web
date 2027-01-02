import type * as React from "react";
import { V2ForbiddenState } from "@/v2/shared/components";
import { useV2BranchRestriction } from "@/v2/shared/hooks/useV2BranchRestriction";
import { useReconciliationText } from "../../../hooks/useReconciliationText";
import "../../../reconciliation.locale";

export interface ReconciliationBranchGateProps {
  /** Các quyền trang dùng; giới hạn chi nhánh ở một quyền là chặn. */
  collections: readonly string[];
  children: React.ReactNode;
}

/** Đối soát luôn lấy đủ mọi chi nhánh nên chỉ mở cho kế toán tổng; máy chủ cũng chặn như vậy. */
export const ReconciliationBranchGate: React.FC<
  ReconciliationBranchGateProps
> = ({ collections, children }) => {
  const k = useReconciliationText();
  const isRestricted = useV2BranchRestriction();
  return collections.some(isRestricted) ? (
    <V2ForbiddenState
      title={k("branchGate.title")}
      description={k("branchGate.description")}
      onGoHome={() => window.location.assign("/")}
    />
  ) : (
    <>{children}</>
  );
};
ReconciliationBranchGate.displayName = "ReconciliationBranchGate";
