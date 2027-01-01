import type * as React from "react";
import {
  ReconciliationPreview,
  type ReconciliationTranslate,
} from "@/v2/core/reconciliation";
import { V2StandardDrawer } from "@/v2/shared/components";
import type { useFinanceReconReview } from "../../hooks/useFinanceReconReview";

export interface FinanceReconReviewProps {
  review: ReturnType<typeof useFinanceReconReview>;
  canUpdate: boolean;
  k: ReconciliationTranslate;
}

/** Xem trước các thay đổi rồi mới ghi; chỉ hiện sau khi bấm Kiểm tra. */
export const FinanceReconReview: React.FC<FinanceReconReviewProps> = ({
  review,
  canUpdate,
  k,
}) => {
  const { preview, selected } = review;
  if (!preview) return null;
  return (
    <V2StandardDrawer
      open
      onClose={review.close}
      mode="view"
      title={k("preview.title")}
      layout="1-column"
      size="lg"
      actions={
        canUpdate && preview.changes.length > 0
          ? [
              {
                label: k("preview.apply", { count: selected.length }),
                primary: true,
                disabled: !selected.length || review.applying,
                onClick: () => review.setConfirming(true),
              },
            ]
          : []
      }
    >
      <ReconciliationPreview
        preview={preview}
        applying={review.applying}
        selected={selected}
        onSelectionChange={review.setSelected}
        confirming={review.confirming}
        onConfirmingChange={review.setConfirming}
        onApply={review.apply}
      />
    </V2StandardDrawer>
  );
};
FinanceReconReview.displayName = "FinanceReconReview";
